import { Router } from 'express';
import { Document } from '../models/index.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();
router.use(authenticate);

// List my documents
router.get('/', async (req, res) => {
    try {
        const docs = await Document.findAll({
            where: { patientId: req.userId },
            order: [['createdAt', 'DESC']]
        });
        res.json(docs);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Upload a document (simulated)
router.post('/', async (req, res) => {
    try {
        const { name, type } = req.body;
        if (!name) return res.status(400).json({ error: 'Nom requis' });

        const doc = await Document.create({
            name,
            type: type || 'PDF',
            patientId: req.userId
        });
        res.status(201).json(doc);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Delete a document
router.delete('/:id', async (req, res) => {
    try {
        const doc = await Document.findByPk(req.params.id);
        if (!doc) return res.status(404).json({ error: 'Document non trouvé' });
        if (doc.patientId !== req.userId) return res.status(403).json({ error: 'Interdit' });

        await doc.destroy();
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

export default router;
