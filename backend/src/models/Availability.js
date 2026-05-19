import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Availability = sequelize.define('Availability', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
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
    day_of_week: {
      type: DataTypes.TINYINT,
      allowNull: false,
      validate: { min: 0, max: 6 },
    },
    start_time: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    end_time: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    slot_duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30,
      comment: 'Durée en minutes',
    },
  }, {
    tableName: 'Availabilities',
    underscored: false,
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
  });

  return Availability;
};
