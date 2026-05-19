import sequelize from './src/config/database.js';

async function fixEnum() {
    try {
        await sequelize.authenticate();
        console.log('Connecté à la BD, modification de la colonne status...');
        await sequelize.query("ALTER TABLE Appointments MODIFY COLUMN status ENUM('pending', 'scheduled', 'accepted', 'cancelled') NOT NULL DEFAULT 'pending';");
        console.log('✅ Colonne status modifiée avec succès.');
        process.exit(0);
    } catch (err) {
        console.error('Erreur :', err);
        process.exit(1);
    }
}

fixEnum();
