import readline from 'readline';
import bcrypt from 'bcrypt';
import sequelize from '../config/database.js';
import { Doctor, Availability } from '../models/index.js';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function createDoctor() {
    try {
        await sequelize.authenticate();

        console.log("\n=== Création d'un nouveau Médecin ===\n");

        const nom = await question('Nom: ');
        const prenom = await question('Prénom: ');
        const email = await question('Email: ');

        console.log('\nSpécialités disponibles:');
        console.log('cardiologie, dermatologie, generaliste, pediatrie, gynecologie, ophtalmologie, orl, neurologie, rhumatologie');
        const specialite = await question('Spécialité: ');

        const password = await question('Mot de passe (min 8 car): ');
        const generateAvails = await question('Générer disponibilités par défaut (Lundi-Vendredi, 09h-17h, 30m) ? (O/n): ');

        if (!nom || !prenom || !email || !specialite || !password) {
            console.log('\n❌ Erreur: Tous les champs sont obligatoires.');
            process.exit(1);
        }

        if (password.length < 8) {
            console.log('\n❌ Erreur: Le mot de passe doit faire au moins 8 caractères.');
            process.exit(1);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const doctor = await Doctor.create({
            nom: nom.trim(),
            prenom: prenom.trim(),
            email: email.trim().toLowerCase(),
            specialite: specialite.trim().toLowerCase(),
            password: hashedPassword,
            biographie: '',
            smsRemindersEnabled: true,
            emailNotificationsEnabled: true
        });

        if (generateAvails.trim().toLowerCase() !== 'n') {
            const availabilities = [];
            for (let i = 0; i < 5; i++) {
                availabilities.push({
                    doctorId: doctor.id,
                    day_of_week: i,
                    start_time: '09:00:00',
                    end_time: '17:00:00',
                    slot_duration: 30
                });
            }
            await Availability.bulkCreate(availabilities);
            console.log(`\n✅ Plages horaires standards créées (Lun-Ven 09:00-17:00).`);
        }

        console.log(`\n✅ Compte créé avec succès !`);
        console.log(`   Dr ${doctor.prenom} ${doctor.nom}`);
        console.log(`   Email: ${doctor.email}`);
        console.log(`   Spécialité: ${doctor.specialite}\n`);

    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            console.error('\n❌ Erreur: Cet email est déjà utilisé.');
        } else {
            console.error('\n❌ Erreur détaillée:', error.message);
        }
    } finally {
        rl.close();
        process.exit(0);
    }
}

createDoctor();
