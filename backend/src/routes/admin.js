import { Router } from 'express';
import bcrypt from 'bcrypt';
import { Admin, Patient, Doctor, Appointment, sequelize } from '../models/index.js';
import { authenticate, authenticateAdmin } from '../middlewares/auth.js';

const router = Router();
const SALT_ROUNDS = 10;

router.use(authenticate, authenticateAdmin);

// Liste de tous les utilisateurs
router.get('/users', async (req, res) => {
    try {
        const patients = await Patient.findAll({ attributes: { exclude: ['password'] } });
        const doctors = await Doctor.findAll({ attributes: { exclude: ['password'] } });
        res.json({ patients, doctors });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Suspendre/Réactiver un compte
router.post('/users/:role/:id/toggle-suspension', async (req, res) => {
    try {
        const { role, id } = req.params;
        let user;
        if (role === 'patient') user = await Patient.findByPk(id);
        else if (role === 'doctor') user = await Doctor.findByPk(id);

        if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });

        user.isSuspended = !user.isSuspended;
        await user.save();

        res.json({ message: `Compte ${user.isSuspended ? 'suspendu' : 'réactivé'} avec succès`, isSuspended: user.isSuspended });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Créer un médecin (Admin only)
router.post('/doctors/create', async (req, res) => {
    try {
        const { nom, prenom, email, password, specialite, hopital } = req.body;
        const existing = await Doctor.findOne({ where: { email } });
        if (existing) return res.status(409).json({ error: 'Email déjà utilisé' });

        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const doctor = await Doctor.create({
            nom, prenom, email, password: hashedPassword, specialite, hopital
        });

        res.status(201).json({ message: 'Médecin créé avec succès', doctor: { id: doctor.id, nom: doctor.nom, prenom: doctor.prenom } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Mettre à jour un médecin (Admin)
router.put('/doctors/:id', async (req, res) => {
    try {
        const { nom, prenom, email, specialite, hopital, isSuspended } = req.body;
        const doctor = await Doctor.findByPk(req.params.id);
        if (!doctor) return res.status(404).json({ error: 'Médecin non trouvé' });

        await doctor.update({ nom, prenom, email, specialite, hopital, isSuspended });
        res.json({ message: 'Médecin mis à jour', doctor });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Gérer les disponibilités (Admin)
router.get('/doctors/:id/availabilities', async (req, res) => {
    try {
        const { Availability } = await import('../models/index.js');
        const avails = await Availability.findAll({ where: { doctorId: req.params.id } });
        res.json(avails);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

router.post('/doctors/:id/availabilities', async (req, res) => {
    try {
        const { Availability } = await import('../models/index.js');
        const { day_of_week, start_time, end_time, slot_duration } = req.body;
        
        // Check for existing availability for this day
        const existing = await Availability.findOne({ 
            where: { doctorId: req.params.id, day_of_week } 
        });
        if (existing) {
            return res.status(400).json({ 
                error: 'Conflit de disponibilité : Un créneau existe déjà pour ce jour.',
                details: 'Vous ne pouvez pas ajouter plusieurs blocs de disponibilité pour le même jour. Veuillez d\'abord supprimer le créneau existant pour ce jour avant d\'en créer un nouveau.'
            });
        }

        const avail = await Availability.create({
            doctorId: req.params.id,
            day_of_week,
            start_time,
            end_time,
            slot_duration: slot_duration || 30
        });
        res.status(201).json(avail);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

router.delete('/availabilities/:id', async (req, res) => {
    try {
        const { Availability } = await import('../models/index.js');
        const avail = await Availability.findByPk(req.params.id);
        if (!avail) return res.status(404).json({ error: 'Disponibilité non trouvée' });
        await avail.destroy();
        res.json({ message: 'Disponibilité supprimée' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Statistiques globales
router.get('/stats', async (req, res) => {
    try {
        const totalAppointments = await Appointment.count({ where: { status: 'Terminé' } });
        const totalPatients = await Patient.count();
        const totalDoctors = await Doctor.count();
        const totalHospitals = await Doctor.count({
            distinct: true,
            col: 'hopital',
            where: {
                hopital: { [sequelize.Sequelize.Op.ne]: null }
            }
        });

        // Nouveaux inscrits (30 derniers jours)
        const { Op } = sequelize.Sequelize;
        const thirtyDaysAgo = new Date(new Date() - 30 * 24 * 60 * 60 * 1000);
        const newPatients = await Patient.count({ where: { createdAt: { [Op.gte]: thirtyDaysAgo } } });

        res.json({
            totalAppointments,
            totalPatients,
            totalDoctors,
            newPatientsLast30Days: newPatients,
            totalHospitals
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

export default router;
