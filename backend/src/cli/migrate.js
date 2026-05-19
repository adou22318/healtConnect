import sequelize from '../config/database.js';
import '../models/index.js';

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('Connexion MySQL établie.');
    await sequelize.sync({ alter: true });
    console.log('Migrations terminées.');
    process.exit(0);
  } catch (err) {
    console.error('Erreur migration:', err);
    process.exit(1);
  }
}

migrate();
