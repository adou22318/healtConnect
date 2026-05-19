import sequelize from '../config/database.js';
import PatientModel from './Patient.js';
import DoctorModel from './Doctor.js';
import AvailabilityModel from './Availability.js';
import AppointmentModel from './Appointment.js';
import DocumentModel from './Document.js';
import ReviewModel from './Review.js';
import AdminModel from './Admin.js';

const Patient = PatientModel(sequelize);
const Doctor = DoctorModel(sequelize);
const Availability = AvailabilityModel(sequelize);
const Appointment = AppointmentModel(sequelize);
const Document = DocumentModel(sequelize);
const Review = ReviewModel(sequelize);
const Admin = AdminModel(sequelize);

Doctor.hasMany(Availability, { foreignKey: 'doctorId' });
Availability.belongsTo(Doctor, { foreignKey: 'doctorId' });

Doctor.hasMany(Appointment, { foreignKey: 'doctorId' });
Patient.hasMany(Appointment, { foreignKey: 'patientId' });
Appointment.belongsTo(Doctor, { foreignKey: 'doctorId' });
Appointment.belongsTo(Patient, { foreignKey: 'patientId' });

Patient.hasMany(Document, { foreignKey: 'patientId' });
Document.belongsTo(Patient, { foreignKey: 'patientId' });

Doctor.hasMany(Review, { foreignKey: 'doctorId' });
Patient.hasMany(Review, { foreignKey: 'patientId' });
Review.belongsTo(Doctor, { foreignKey: 'doctorId' });
Review.belongsTo(Patient, { foreignKey: 'patientId' });

export {
  sequelize,
  Patient,
  Doctor,
  Availability,
  Appointment,
  Document,
  Review,
  Admin,
};
