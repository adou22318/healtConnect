import Joi from 'joi';

const phoneRegex = /^\+?\d{8,15}$/;
const amoRegex = /^[A-Za-z0-9\-]{8,20}$/;

export const patientProfileSchema = Joi.object({
  nom: Joi.string().required().max(100),
  prenom: Joi.string().required().max(100),
  email: Joi.string().email().required().max(255),
  telephone: Joi.string().pattern(phoneRegex).required().messages({
    'string.pattern.base': 'Le numéro de téléphone doit comporter entre 8 et 15 chiffres.',
    'any.required': 'Le numéro de téléphone est obligatoire.'
  }),
  numero_amo: Joi.string().pattern(amoRegex).required().messages({
    'string.pattern.base': 'Le numéro AMO est invalide.',
    'any.required': 'Le numéro AMO est obligatoire.'
  }),
});

export const doctorProfileSchema = Joi.object({
  biographie: Joi.string().allow('', null).max(5000),
  email: Joi.string().email().optional().max(255),
  telephone: Joi.string().pattern(phoneRegex).optional().messages({
    'string.pattern.base': 'Le numéro de téléphone doit comporter entre 8 et 15 chiffres.',
  }),
});

export const passwordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).required(),
});

export const settingsSchema = Joi.object({
  smsRemindersEnabled: Joi.boolean().optional(),
  emailNotificationsEnabled: Joi.boolean().optional(),
});
