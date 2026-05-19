import { DataTypes } from 'sequelize';

const SPECIALITES = [
  'cardiologie', 'dermatologie', 'generaliste', 'pediatrie',
  'gynecologie', 'ophtalmologie', 'orl', 'neurologie', 'rhumatologie',
];

export default (sequelize) => {
  const Doctor = sequelize.define('Doctor', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nom: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    prenom: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    specialite: {
      type: DataTypes.ENUM(...SPECIALITES),
      allowNull: false,
    },
    biographie: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    smsRemindersEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
    },
    emailNotificationsEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
    },
    photoUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    isSuspended: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    hopital: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
  }, {
    tableName: 'Doctors',
    underscored: false,
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
  });

  Doctor.SPECIALITES = SPECIALITES;
  return Doctor;
};
