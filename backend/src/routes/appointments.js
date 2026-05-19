import { Router } from 'express';
import { Op } from 'sequelize';
import { Appointment, Patient, Doctor, Availability } from '../models/index.js';
import { sequelize } from '../models/index.js';
import { authenticate, authenticatePatient } from '../middlewares/auth.js';
import { createAppointmentSchema } from '../validators/appointments.js';

const router = Router();

router.use(authenticate);

function parseTime(timeVal) {
  if (typeof timeVal === 'object' && timeVal.getHours) {
    return timeVal.getHours() * 60 + timeVal.getMinutes();
  }
  const str = String(timeVal);
  const [h, m] = str.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

async function checkSlotValid(doctorId, dateTime, slotDuration = 30) {
  const d = new Date(dateTime);
  const dayOfWeek = d.getDay() === 0 ? 6 : d.getDay() - 1;
  const timeM = d.getHours() * 60 + d.getMinutes();

  const avails = await Availability.findAll({
    where: { doctorId, day_of_week: dayOfWeek },
  });
  for (const av of avails) {
    const startM = parseTime(av.start_time);
    const endM = parseTime(av.end_time);
    const duration = av.slot_duration || 30;
    if (timeM >= startM && timeM + duration <= endM) {
      const slotStart = timeM;
      if ((slotStart - startM) % duration === 0) return true;
    }
  }
  return false;
}

router.post('/', authenticatePatient, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { error, value } = createAppointmentSchema.validate(req.body);
    if (error) {
      await t.rollback();
      return res.status(400).json({ error: error.details[0].message });
    }
    const { doctorId, date_time, motif } = value;
    const patientId = req.userId;

    // Check if the appointment time is in the past
    if (new Date(date_time) <= new Date()) {
      await t.rollback();
      return res.status(400).json({ error: 'Impossible de réserver un créneau déjà passé. Veuillez choisir un horaire futur.' });
    }

    const validSlot = await checkSlotValid(doctorId, date_time);
    if (!validSlot) {
      await t.rollback();
      return res.status(400).json({ error: 'Créneau invalide ou hors plage de disponibilité' });
    }

    const doctor = await Doctor.findByPk(doctorId, { lock: true, transaction: t });
    if (!doctor) {
      await t.rollback();
      return res.status(404).json({ error: 'Médecin non trouvé' });
    }
    const existing = await Appointment.findOne({
      where: {
        doctorId,
        status: { [Op.in]: ['scheduled', 'accepted', 'pending'] },
        date_time: new Date(date_time),
      },
      transaction: t,
    });

    // Check if there's a recently cancelled appointment occupying the slot
    const recentlyCancelled = await Appointment.findOne({
      where: {
        doctorId,
        status: 'cancelled',
        date_time: new Date(date_time),
        cancelledAt: {
          [Op.gt]: new Date(new Date() - 10 * 60 * 1000)
        }
      },
      transaction: t,
    });

    if (existing || recentlyCancelled) {
      await t.rollback();
      return res.status(409).json({ error: 'Ce créneau n\'est plus disponible' });
    }

    const appointment = await Appointment.create(
      {
        patientId,
        doctorId,
        date_time: new Date(date_time),
        motif,
        status: 'pending',
      },
      { transaction: t }
    );
    await t.commit();

    const withAssoc = await Appointment.findByPk(appointment.id, {
      include: [
        { model: Doctor, as: 'Doctor', attributes: ['id', 'nom', 'prenom', 'specialite'] },
      ],
    });
    res.status(201).json(withAssoc);
  } catch (err) {
    await t.rollback();
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.patch('/:id/cancel', async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).json({ error: 'Rendez-vous non trouvé' });

    if (req.userRole === 'patient' && appointment.patientId !== req.userId) {
      return res.status(403).json({ error: 'Vous ne pouvez annuler que vos propres rendez-vous' });
    }
    if (req.userRole === 'doctor' && appointment.doctorId !== req.userId) {
      return res.status(403).json({ error: 'Vous ne pouvez annuler que vos propres rendez-vous' });
    }

    if (appointment.status === 'CANCELLED' || appointment.status === 'cancelled') {
      return res.status(400).json({ error: 'Rendez-vous déjà annulé' });
    }

    appointment.status = 'cancelled';
    appointment.cancelledAt = new Date();
    appointment.cancelledBy = req.userRole === 'patient' ? 'patient' : 'doctor';
    await appointment.save();

    res.json({
      message: 'Rendez-vous annulé',
      appointment,
      alert: req.userRole === 'doctor' ? 'Le médecin a annulé votre rendez-vous.' : null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Annuler le refus (Undo cancel) - Patient only, within 10 min
router.post('/:id/undo-cancel', authenticatePatient, async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).json({ error: 'Rendez-vous non trouvé' });
    if (appointment.patientId !== req.userId) return res.status(403).json({ error: 'Permission refusée' });

    if (appointment.status !== 'cancelled') {
      return res.status(400).json({ error: 'Ce rendez-vous n\'est pas dans un état annulable' });
    }

    if (appointment.cancelledBy !== 'patient') {
      return res.status(403).json({ error: 'Vous ne pouvez annuler que vos propres annulations' });
    }

    const now = new Date();
    const diff = (now - new Date(appointment.cancelledAt)) / 1000 / 60; // minutes
    if (diff > 10) {
      return res.status(400).json({ error: 'Le délai de rétractation de 10 minutes est dépassé' });
    }

    appointment.status = 'scheduled';
    appointment.cancelledAt = null;
    await appointment.save();

    res.json({ message: 'Annulation annulée avec succès', appointment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.get('/my', authenticatePatient, async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      where: {
        patientId: req.userId,
        status: { [Op.in]: ['pending', 'accepted', 'scheduled', 'cancelled', 'Terminé'] }
      },
      include: [{ model: Doctor, as: 'Doctor', attributes: ['id', 'nom', 'prenom', 'specialite'] }],
      order: [['date_time', 'ASC']],
    });
    res.json(appointments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.get('/doctor', async (req, res, next) => {
  if (req.userRole !== 'doctor') return res.status(403).json({ error: 'Réservé aux médecins' });
  next();
}, async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      where: {
        doctorId: req.userId,
        status: { [Op.ne]: 'completed' } // Don't show completed ones here
      },
      include: [{ model: Patient, as: 'Patient', attributes: ['id', 'nom', 'prenom', 'telephone'] }],
      order: [['date_time', 'ASC']],
    });
    res.json(appointments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.patch('/:id/status', async (req, res, next) => {
  if (req.userRole !== 'doctor') return res.status(403).json({ error: 'Réservé aux médecins' });
  next();
}, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'accepted', 'cancelled', 'Terminé'].includes(status)) {
      return res.status(400).json({ error: 'Statut invalide' });
    }
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).json({ error: 'Rendez-vous non trouvé' });
    if (appointment.doctorId !== req.userId) {
      return res.status(403).json({ error: 'Vous ne pouvez modifier que vos propres rendez-vous' });
    }

    if (appointment.status === 'cancelled' && appointment.cancelledBy === 'patient' && status !== 'cancelled') {
      return res.status(403).json({ 
        error: 'Action impossible : Ce rendez-vous a été annulé par le patient.',
        details: 'En tant que médecin, vous ne pouvez pas rétablir un rendez-vous qu\'un patient a lui-même annulé. Le patient doit effectuer une nouvelle demande de réservation s\'il souhaite un nouveau créneau.'
      });
    }

    appointment.status = status;
    if (status === 'cancelled') {
      appointment.status = 'cancelled';
      appointment.cancelledAt = new Date();
      appointment.cancelledBy = 'doctor';
    }

    await appointment.save();
    res.json({
      message: 'Statut mis à jour',
      appointment,
      alert: status === 'cancelled' ? 'Le médecin a annulé votre rendez-vous.' : null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

export default router;
