import { DataTypes } from 'sequelize';

export default (sequelize) => {
    const Document = sequelize.define('Document', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        type: {
            type: DataTypes.STRING,
            defaultValue: 'PDF',
        },
        patientId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        // In a real app, this would be a path or S3 key
        fileData: {
            type: DataTypes.TEXT, // Simulating content for the demo
            allowNull: true,
        }
    });

    return Document;
};
