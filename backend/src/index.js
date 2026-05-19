import app from './app.js';
import sequelize from './config/database.js';

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('Base de données connectée et synchronisée.');
    app.listen(PORT, () => console.log(`Backend HealthConnect sur http://localhost:${PORT}`));
  } catch (err) {
    console.error('Erreur démarrage:', err);
    process.exit(1);
  }
}

start();
