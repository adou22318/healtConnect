import { DataTypes } from 'sequelize';

const STATUS = ['pending', 'scheduled', 'accepted', 'cancelled', 'Terminé'];

export default (sequelize) => {
  const Appointment = sequelize.define('Appointment', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    patientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Patients',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    doctorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Doctors',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    date_time: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    motif: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...STATUS),
      allowNull: false,
      defaultValue: 'scheduled',
    },
    cancelledAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    cancelledBy: {
      type: DataTypes.ENUM('patient', 'doctor'),
      allowNull: true,
    },
  }, {
    tableName: 'Appointments',
    underscored: false,
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    indexes: [
      { fields: ['doctorId', 'date_time'] },
      { fields: ['patientId'] },
    ],
  });

  Appointment.STATUS = STATUS;
  return Appointment;
};
