import { Router } from 'express';
import { Review, Appointment, Patient, Doctor } from '../models/index.js';
import { authenticate, authenticatePatient } from '../middlewares/auth.js';

const router = Router();

// Créer un avis
router.post('/', authenticate, authenticatePatient, async (req, res) => {
    try {
        const { rating, comment, doctorId } = req.body;
        const patientId = req.userId;

        // Vérifier si un RDV est 'Terminé'
        const appointment = await Appointment.findOne({
            where: {
                patientId,
                doctorId,
                status: 'Terminé'
            }
        });

        if (!appointment) {
            return res.status(403).json({ error: "Vous ne pouvez laisser un avis que pour un rendez-vous terminé." });
        }

        const review = await Review.create({
            rating,
            comment,
            patientId,
            doctorId
        });

        res.status(201).json(review);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer les avis d'un médecin
router.get('/doctor/:doctorId', async (req, res) => {
    try {
        const reviews = await Review.findAll({
            where: { doctorId: req.params.doctorId },
            include: [{ model: Patient, attributes: ['nom', 'prenom', 'photoUrl'] }],
            order: [['createdAt', 'DESC']]
        });
        res.json(reviews);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

export default router;
