import { Router } from 'express';
import bcrypt from 'bcrypt';
import { Patient, Doctor } from '../models/index.js';
import { authenticate } from '../middlewares/auth.js';
import {
  patientProfileSchema,
  doctorProfileSchema,
  passwordSchema,
  settingsSchema,
} from '../validators/profile.js';

const router = Router();
router.use(authenticate);
const SALT_ROUNDS = 10;

const FORBIDDEN_DOCTOR_KEYS = ['nom', 'prenom', 'specialite', 'numero_amo'];

function hasForbiddenDoctorKeys(body) {
  return FORBIDDEN_DOCTOR_KEYS.some((key) => body[key] !== undefined);
}

router.put('/', async (req, res) => {
  try {
    const { userRole, userId } = req;
    const body = req.body || {};

    // Determine model
    const Model = userRole === 'patient' ? Patient : Doctor;
    const user = await Model.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: `${userRole === 'patient' ? 'Patient' : 'Médecin'} non trouvé` });
    }

    // Handle password change if requested
    if (body.currentPassword && body.newPassword) {
      const { error } = passwordSchema.validate({
        currentPassword: body.currentPassword,
        newPassword: body.newPassword,
      });
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const isMatch = await bcrypt.compare(body.currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
      }

      const hashedPassword = await bcrypt.hash(body.newPassword, SALT_ROUNDS);
      user.password = hashedPassword;
      // We don't save yet, we let the subsequent update or a final save handle it
    }

    if (userRole === 'patient') {
      const { error, value } = patientProfileSchema.validate(body, { allowUnknown: true });
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      await user.update({
        nom: value.nom,
        prenom: value.prenom,
        email: value.email,
        telephone: value.telephone,
        numero_amo: value.numero_amo,
        // If password was set above, user.password is already updated on the instance
        password: user.password
      });
      const { password, ...rest } = user.toJSON();
      return res.json({ ...rest, passwordChanged: !!body.newPassword });
    }

    if (userRole === 'doctor') {
      if (hasForbiddenDoctorKeys(body)) {
        return res.status(403).json({
          error: 'Les champs nom, prénom et spécialité sont gérés par l\'administrateur et ne peuvent pas être modifiés.',
        });
      }
      const { error, value } = doctorProfileSchema.validate(body, { allowUnknown: true });
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      await user.update({
        biographie: value.biographie ?? '',
        email: value.email || user.email,
        telephone: value.telephone || user.telephone,
        password: user.password
      });
      const { password, ...rest } = user.toJSON();
      return res.json({ ...rest, passwordChanged: !!body.newPassword });
    }

    return res.status(403).json({ error: 'Rôle non autorisé' });
  } catch (err) {
    console.error(err);
    if (err.name === 'SequelizeUniqueConstraintError') {
      const field = err.errors[0]?.path;
      if (field === 'email') {
        return res.status(409).json({ error: 'Cette adresse email est déjà utilisée par un autre compte.' });
      }
      return res.status(409).json({ error: 'Email ou numéro AMO déjà utilisé' });
    }
    return res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.put('/password', async (req, res) => {
  try {
    const { userRole, userId } = req;
    const { error, value } = passwordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const Model = userRole === 'patient' ? Patient : Doctor;
    const user = await Model.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    const valid = await bcrypt.compare(value.currentPassword, user.password);
    if (!valid) {
      return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
    }

    const hashedPassword = await bcrypt.hash(value.newPassword, SALT_ROUNDS);
    await user.update({ password: hashedPassword });
    return res.status(200).json({ message: 'Mot de passe mis à jour' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const { error, value } = settingsSchema.validate(req.body || {});
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { userRole, userId } = req;
    const Model = userRole === 'patient' ? Patient : Doctor;
    const user = await Model.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    const updates = {};
    if (value.smsRemindersEnabled !== undefined) {
      updates.smsRemindersEnabled = value.smsRemindersEnabled;
    }
    if (value.emailNotificationsEnabled !== undefined) {
      updates.emailNotificationsEnabled = value.emailNotificationsEnabled;
    }
    if (Object.keys(updates).length > 0 && user.update) {
      await user.update(updates);
    }
    return res.status(200).json({ message: 'Paramètres enregistrés' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.delete('/', async (req, res) => {
  try {
    const { userRole, userId } = req;
    const Model = userRole === 'patient' ? Patient : Doctor;
    const user = await Model.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    await user.destroy();
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({
        error: 'Impossible de supprimer le compte : des rendez-vous y sont encore associés.',
      });
    }
    return res.status(500).json({ error: 'Erreur serveur' });
  }
});

export default router;
