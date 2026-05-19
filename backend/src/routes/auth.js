import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Patient, Doctor, Admin } from '../models/index.js';
import { patientRegisterSchema, loginSchema } from '../validators/auth.js';

const router = Router();
const SALT_ROUNDS = 10;

router.post('/patient/register', async (req, res) => {
  try {
    const { error, value } = patientRegisterSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const existing = await Patient.findOne({ where: { email: value.email } });
    if (existing) {
      return res.status(409).json({ error: 'Cet email est déjà utilisé' });
    }
    const existingAmo = await Patient.findOne({ where: { numero_amo: value.numero_amo } });
    if (existingAmo) {
      return res.status(409).json({ error: 'Ce numéro AMO est déjà enregistré' });
    }
    const hashedPassword = await bcrypt.hash(value.password.trim(), SALT_ROUNDS);
    const patient = await Patient.create({
      ...value,
      email: value.email.trim().toLowerCase(),
      password: hashedPassword,
    });
    const token = jwt.sign(
      { id: patient.id, role: 'patient' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    res.status(201).json({
      token,
      user: { id: patient.id, nom: patient.nom, prenom: patient.prenom, email: patient.email, role: 'patient' },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const email = value.email.trim().toLowerCase();
    const inputPassword = value.password.trim();

    let user = await Patient.findOne({ where: { email } });
    let role = 'patient';
    if (!user) {
      user = await Doctor.findOne({ where: { email } });
      role = 'doctor';
    }
    if (!user) {
      user = await Admin.findOne({ where: { email } });
      role = 'admin';
    }
    if (!user) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    if (role !== 'admin' && user.isSuspended) {
      return res.status(403).json({ error: 'Ce compte est suspendu' });
    }
    const valid = await bcrypt.compare(inputPassword, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }
    const token = jwt.sign(
      { id: user.id, role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    const { password, ...userData } = user.toJSON();
    res.json({ token, user: { ...userData, role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

export default router;
