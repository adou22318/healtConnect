import Joi from 'joi';

export const createAppointmentSchema = Joi.object({
  doctorId: Joi.number().integer().positive().required(),
  date_time: Joi.date().greater('now').required(),
  motif: Joi.string().required().min(1).max(2000),
});
