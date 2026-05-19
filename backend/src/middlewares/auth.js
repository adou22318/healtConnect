import jwt from 'jsonwebtoken';
import { Patient, Doctor, Admin } from '../models/index.js';

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant' });
  }
  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    if (decoded.role === 'patient') {
      const patient = await Patient.findByPk(decoded.id);
      if (!patient) return res.status(401).json({ error: 'Utilisateur invalide' });
      if (patient.isSuspended) return res.status(403).json({ error: 'Compte suspendu' });
      req.user = { id: patient.id, role: 'patient', ...patient.toJSON() };
      req.userId = patient.id;
      req.userRole = 'patient';
    } else if (decoded.role === 'doctor') {
      const doctor = await Doctor.findByPk(decoded.id);
      if (!doctor) return res.status(401).json({ error: 'Utilisateur invalide' });
      if (doctor.isSuspended) return res.status(403).json({ error: 'Compte suspendu' });
      req.user = { id: doctor.id, role: 'doctor', ...doctor.toJSON() };
      req.userId = doctor.id;
      req.userRole = 'doctor';
    } else if (decoded.role === 'admin') {
      const admin = await Admin.findByPk(decoded.id);
      if (!admin) return res.status(401).json({ error: 'Utilisateur invalide' });
      req.user = { id: admin.id, role: 'admin', ...admin.toJSON() };
      req.userId = admin.id;
      req.userRole = 'admin';
    } else {
      return res.status(401).json({ error: 'Rôle invalide' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
};

export const authenticateAdmin = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
  }
  next();
};

export const authenticatePatient = (req, res, next) => {
  if (req.userRole !== 'patient') {
    return res.status(403).json({ error: 'Réservé aux patients' });
  }
  next();
};

export const authenticateDoctor = (req, res, next) => {
  if (req.userRole !== 'doctor') {
    return res.status(403).json({ error: 'Réservé aux médecins' });
  }
  next();
};
