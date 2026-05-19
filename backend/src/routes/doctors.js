import { Router } from 'express';
import bcrypt from 'bcrypt';
import { Op } from 'sequelize';
import { Doctor, Availability, Appointment } from '../models/index.js';

const router = Router();

function parseWeekParam(week) {
  if (!week) {
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - (now.getDay() || 7) + 1);
    monday.setHours(0, 0, 0, 0);
    return monday;
  }
  if (/^\d{4}-W\d{2}$/.test(week)) {
    const [year, weekNum] = week.split('-W').map(Number);
    const jan1 = new Date(year, 0, 1);
    const monday = new Date(jan1);
    monday.setDate(jan1.getDate() - jan1.getDay() + 1 + (weekNum - 1) * 7);
    monday.setHours(0, 0, 0, 0);
    return monday;
  }
  const d = new Date(week);
  if (isNaN(d.getTime())) return null;
  const monday = new Date(d);
  monday.setDate(d.getDate() - (d.getDay() || 7) + 1);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

router.get('/', async (req, res) => {
  try {
    const { specialty, search } = req.query;
    const where = { isSuspended: false };
    if (specialty) where.specialite = specialty;
    if (search) {
      where[Op.or] = [
        { nom: { [Op.like]: `%${search}%` } },
        { prenom: { [Op.like]: `%${search}%` } },
      ];
    }
    const doctors = await Doctor.findAll({
      where,
      attributes: ['id', 'nom', 'prenom', 'email', 'specialite', 'biographie', 'photoUrl'],
      order: [['nom', 'ASC']],
    });
    res.json(doctors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.get('/:id/slots', async (req, res) => {
  try {
    const { id } = req.params;
    const { week } = req.query;
    const monday = parseWeekParam(week);
    if (!monday) {
      return res.status(400).json({ error: 'Paramètre week invalide (format: YYYY-Www ou date ISO)' });
    }
    const doctor = await Doctor.findByPk(id);
    if (!doctor) return res.status(404).json({ error: 'Médecin non trouvé' });

    if (doctor.isSuspended) {
      return res.status(403).json({ error: 'Ce médecin est actuellement suspendu et ne peut pas recevoir de rendez-vous.' });
    }

    const availabilities = await Availability.findAll({
      where: { doctorId: id },
    });
    if (!availabilities.length) {
      return res.json([]);
    }

    const slots = [];
    const weekEnd = new Date(monday);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const existingAppointments = await Appointment.findAll({
      where: {
        doctorId: id,
        [Op.or]: [
          { status: { [Op.in]: ['scheduled', 'pending', 'accepted'] } },
          {
            status: 'cancelled',
            cancelledAt: { [Op.gt]: new Date(new Date() - 10 * 60 * 1000) }
          }
        ],
        date_time: { [Op.between]: [monday, weekEnd] },
      },
      attributes: ['date_time'],
    });
    const bookedTimes = new Set(
      existingAppointments.map((a) => {
        const d = new Date(a.date_time);
        const y = d.getFullYear();
        const mo = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const h = String(d.getHours()).padStart(2, '0');
        const min = String(d.getMinutes()).padStart(2, '0');
        return `${y}-${mo}-${day}-${h}-${min}`;
      })
    );

    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const date = new Date(monday);
      date.setDate(date.getDate() + dayOffset);
      const dayOfWeek = date.getDay() === 0 ? 6 : date.getDay() - 1;

      const dayAvailabilities = availabilities.filter((a) => a.day_of_week === dayOfWeek);
      for (const av of dayAvailabilities) {
        const startM = timeToMinutes(av.start_time);
        const endM = timeToMinutes(av.end_time);
        const duration = av.slot_duration || 30;

        for (let m = startM; m + duration <= endM; m += duration) {
          const timeStr = minutesToTime(m);
          const slotDate = new Date(date);
          const [h, min] = timeStr.split(':').map(Number);
          slotDate.setHours(h, min, 0, 0);

          if (slotDate <= new Date()) continue;

          const dateStr = slotDate.toISOString().slice(0, 10);
          const key = `${dateStr}-${String(h).padStart(2, '0')}-${String(min).padStart(2, '0')}`;
          const available = !bookedTimes.has(key);
          slots.push({
            date: slotDate.toISOString(),
            time: timeStr,
            dayOfWeek: date.toISOString().slice(0, 10),
            available,
          });
        }
      }
    }

    slots.sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json(slots);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.get('/:id/availability-overview', async (req, res) => {
  try {
    const { id } = req.params;
    const { month } = req.query; // YYYY-MM
    if (!month) return res.status(400).json({ error: 'Mois requis (YYYY-MM)' });

    const startDate = new Date(`${month}-01T00:00:00Z`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const doctor = await Doctor.findByPk(id);
    if (!doctor) return res.status(404).json({ error: 'Médecin non trouvé' });

    const availabilities = await Availability.findAll({ where: { doctorId: id } });
    if (!availabilities.length) return res.json([]);

    const booked = await Appointment.findAll({
      where: {
        doctorId: id,
        [Op.or]: [
          { status: { [Op.in]: ['scheduled', 'pending', 'accepted'] } },
          {
            status: 'cancelled',
            cancelledAt: { [Op.gt]: new Date(new Date() - 10 * 60 * 1000) }
          }
        ],
        date_time: { [Op.between]: [startDate, endDate] }
      },
      attributes: ['date_time']
    });

    const bookedTimes = new Set(booked.map(b => b.date_time.toISOString()));

    const availableDays = new Set();
    const tempDate = new Date(startDate);

    while (tempDate < endDate) {
      const dayOfWeek = tempDate.getUTCDay() === 0 ? 6 : tempDate.getUTCDay() - 1;
      const dayAvails = availabilities.filter(a => a.day_of_week === dayOfWeek);

      let hasSlot = false;
      for (const av of dayAvails) {
        const startM = timeToMinutes(av.start_time);
        const endM = timeToMinutes(av.end_time);
        const duration = av.slot_duration || 30;

        for (let m = startM; m + duration <= endM; m += duration) {
          const slotDate = new Date(tempDate);
          slotDate.setUTCHours(Math.floor(m / 60), m % 60, 0, 0);

          if (slotDate > new Date() && !bookedTimes.has(slotDate.toISOString())) {
            hasSlot = true;
            break;
          }
        }
        if (hasSlot) break;
      }

      if (hasSlot) {
        availableDays.add(tempDate.toISOString().slice(0, 10));
      }
      tempDate.setUTCDate(tempDate.getUTCDate() + 1);
    }

    res.json(Array.from(availableDays));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findByPk(req.params.id, {
      attributes: ['id', 'nom', 'prenom', 'email', 'specialite', 'biographie', 'photoUrl', 'hopital', 'isSuspended'],
    });
    if (!doctor) return res.status(404).json({ error: 'Médecin non trouvé' });

    if (doctor.isSuspended) {
      return res.status(403).json({ error: 'Ce profil de médecin est suspendu.' });
    }
    res.json(doctor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// API d'Administration pour les Médecins (Création, Modification, Suppression)

router.post('/', async (req, res) => {
  try {
    const { nom, prenom, email, specialite, password, biographie, generateAvails } = req.body;

    if (!nom || !prenom || !email || !specialite || !password) {
      return res.status(400).json({ error: 'nom, prenom, email, specialite, et password sont requis.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
    }

    const existing = await Doctor.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Un médecin avec cet email existe déjà.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const doctor = await Doctor.create({
      nom: nom.trim(),
      prenom: prenom.trim(),
      email: email.trim().toLowerCase(),
      specialite: specialite.trim().toLowerCase(),
      password: hashedPassword,
      biographie: biographie || '',
      smsRemindersEnabled: true,
      emailNotificationsEnabled: true
    });

    if (generateAvails) {
      const availabilities = [];
      for (let i = 0; i < 5; i++) {
        availabilities.push({
          doctorId: doctor.id,
          day_of_week: i,
          start_time: '09:00:00',
          end_time: '17:00:00',
          slot_duration: 30
        });
      }
      await Availability.bulkCreate(availabilities);
    }

    const { password: _, ...doctorData } = doctor.toJSON();
    res.status(201).json({ message: 'Médecin créé avec succès', doctor: doctorData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, prenom, email, specialite, biographie, password } = req.body;

    const doctor = await Doctor.findByPk(id);
    if (!doctor) {
      return res.status(404).json({ error: 'Médecin non trouvé' });
    }

    const updates = {};
    if (nom !== undefined) updates.nom = nom.trim();
    if (prenom !== undefined) updates.prenom = prenom.trim();
    if (email !== undefined) {
      const testEmail = email.trim().toLowerCase();
      if (testEmail !== doctor.email) {
        const existing = await Doctor.findOne({ where: { email: testEmail } });
        if (existing) {
          return res.status(409).json({ error: 'Cet email est déjà utilisé par un autre médecin.' });
        }
        updates.email = testEmail;
      }
    }
    if (specialite !== undefined) updates.specialite = specialite.trim().toLowerCase();
    if (biographie !== undefined) updates.biographie = biographie;
    if (password) {
      if (password.length < 8) {
        return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
      }
      updates.password = await bcrypt.hash(password, 10);
    }

    await doctor.update(updates);

    const { password: _, ...doctorData } = doctor.toJSON();
    res.json({ message: 'Médecin mis à jour avec succès', doctor: doctorData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findByPk(id);
    if (!doctor) {
      return res.status(404).json({ error: 'Médecin non trouvé' });
    }

    await doctor.destroy();
    res.status(204).send();
  } catch (err) {
    console.error(err);
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({
        error: 'Impossible de supprimer le médecin : des rendez-vous y sont encore associés.',
      });
    }
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

export default router;
