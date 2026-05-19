import bcrypt from 'bcrypt';
import sequelize from '../config/database.js';
import { Patient, Doctor, Admin, Availability } from '../models/index.js';

const SALT_ROUNDS = 10;

async function seed() {
  try {
    await sequelize.authenticate();
    const hashedPassword = await bcrypt.hash('password123', SALT_ROUNDS);

    const [patient] = await Patient.findOrCreate({
      where: { email: 'patient@test.com' },
      defaults: {
        nom: 'Dupont',
        prenom: 'Jean',
        email: 'patient@test.com',
        password: hashedPassword,
        numero_amo: '1234567890123',
        telephone: '0612345678',
      },
    });

    const [doctor1] = await Doctor.findOrCreate({
      where: { email: 'dr.martin@test.com' },
      defaults: {
        nom: 'Martin',
        prenom: 'Sophie',
        email: 'dr.martin@test.com',
        password: hashedPassword,
        specialite: 'generaliste',
        biographie: 'Médecin généraliste avec 15 ans d\'expérience.',
      },
    });

    const [doctor2] = await Doctor.findOrCreate({
      where: { email: 'dr.bernard@test.com' },
      defaults: {
        nom: 'Bernard',
        prenom: 'Pierre',
        email: 'dr.bernard@test.com',
        password: hashedPassword,
        specialite: 'dermatologie',
        biographie: 'Dermatologue spécialisé.',
      },
    });

    const [admin] = await Admin.findOrCreate({
      where: { email: 'admin@test.com' },
      defaults: {
        nom: 'Administrateur',
        prenom: 'Chef',
        email: 'admin@test.com',
        password: hashedPassword,
      },
    });

    await Availability.findOrCreate({
      where: { doctorId: doctor1.id, day_of_week: 1 },
      defaults: {
        doctorId: doctor1.id,
        day_of_week: 1,
        start_time: '09:00:00',
        end_time: '12:00:00',
        slot_duration: 30,
      },
    });
    await Availability.findOrCreate({
      where: { doctorId: doctor1.id, day_of_week: 2 },
      defaults: {
        doctorId: doctor1.id,
        day_of_week: 2,
        start_time: '14:00:00',
        end_time: '18:00:00',
        slot_duration: 30,
      },
    });
    await Availability.findOrCreate({
      where: { doctorId: doctor2.id, day_of_week: 1 },
      defaults: {
        doctorId: doctor2.id,
        day_of_week: 1,
        start_time: '10:00:00',
        end_time: '17:00:00',
        slot_duration: 30,
      },
    });

    console.log('Seed terminé. Comptes de test :');
    console.log('  Patient: patient@test.com / password123');
    console.log('  Médecin: dr.martin@test.com / password123');
    console.log('  Médecin: dr.bernard@test.com / password123');
    console.log('  Admin: admin@test.com / password123');
    process.exit(0);
  } catch (err) {
    console.error('Erreur seed:', err);
    process.exit(1);
  }
}

seed();
