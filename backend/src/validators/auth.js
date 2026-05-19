import Joi from 'joi';

const phoneRegex = /^\+?\d{8,15}$/;
const amoRegex = /^[A-Za-z0-9\-]{8,20}$/;

export const patientRegisterSchema = Joi.object({
  nom: Joi.string().required().max(100),
  prenom: Joi.string().required().max(100),
  email: Joi.string().email().required().max(255),
  password: Joi.string().min(8).required(),
  numero_amo: Joi.string().pattern(amoRegex).required().max(50),
  telephone: Joi.string().pattern(phoneRegex).required().messages({
    'string.pattern.base': 'Le numéro de téléphone doit comporter entre 8 et 15 chiffres.',
    'any.required': 'Le numéro de téléphone est obligatoire.'
  }),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});
