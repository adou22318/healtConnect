import request from 'supertest';
import app from '../app.js';
import { sequelize, Patient, Doctor, Availability, Appointment } from '../models/index.js';
import bcrypt from 'bcrypt';

const SALT = 10;

async function setup() {
  await sequelize.sync({ force: true });
  const hash = await bcrypt.hash('password123', SALT);
  const [p1] = await Patient.findOrCreate({
    where: { email: 'patient1@test.com' },
    defaults: { nom: 'A', prenom: 'Patient', email: 'patient1@test.com', password: hash, numero_amo: 'AMO001', telephone: '0612345678' },
  });
  const [p2] = await Patient.findOrCreate({
    where: { email: 'patient2@test.com' },
    defaults: { nom: 'B', prenom: 'Patient', email: 'patient2@test.com', password: hash, numero_amo: 'AMO002', telephone: '0698765432' },
  });
  const [d1] = await Doctor.findOrCreate({
    where: { email: 'doc1@test.com' },
    defaults: { nom: 'Martin', prenom: 'Jean', email: 'doc1@test.com', password: hash, specialite: 'generaliste', biographie: '' },
  });
  const [d2] = await Doctor.findOrCreate({
    where: { email: 'doc2@test.com' },
    defaults: { nom: 'Dupuis', prenom: 'Marie', email: 'doc2@test.com', password: hash, specialite: 'dermatologie', biographie: '' },
  });
  await Availability.findOrCreate({
    where: { doctorId: d1.id, day_of_week: 1 },
    defaults: { doctorId: d1.id, day_of_week: 1, start_time: '09:00:00', end_time: '12:00:00', slot_duration: 30 },
  });
  return { p1, p2, d1, d2 };
}

async function login(email, password) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
}

function futureSlot(daysOffset = 7) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  while (d.getDay() !== 2) {
    d.setDate(d.getDate() + 1);
  }
  d.setHours(10, 0, 0, 0);
  return d.toISOString();
}

async function runTests() {
  console.log('=== Tests d\'acceptation HealthConnect ===\n');
  let passed = 0;
  let failed = 0;

  try {
    const { p1, p2, d1, d2 } = await setup();
    const slot = futureSlot(14);

    const token1 = await login('patient1@test.com', 'password123');
    const token2 = await login('patient2@test.com', 'password123');

    console.log('Test 1: Collision - double réservation sur même créneau');
    await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${token1}`)
      .send({ doctorId: d1.id, date_time: slot, motif: 'Consultation A' });
    const res2 = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${token2}`)
      .send({ doctorId: d1.id, date_time: slot, motif: 'Consultation B' });
    if (res2.status === 409) {
      console.log('  OK - 409 Conflict pour le second patient\n');
      passed++;
    } else {
      console.log('  ECHEC - Attendu 409, reçu', res2.status, res2.body, '\n');
      failed++;
    }

    console.log('Test 2: Annulation garde le créneau réservé pendant 10 min');
    const apt = await Appointment.findOne({ where: { patientId: p1.id } });
    await request(app)
      .patch(`/api/appointments/${apt.id}/cancel`)
      .set('Authorization', `Bearer ${token1}`);
    const slotsRes = await request(app).get(`/api/doctors/${d1.id}/slots?week=${slot.slice(0, 10)}`);
    const dayStr = slot.slice(0, 10);
    const stillReserved = !slotsRes.body.some((s) => (s.dayOfWeek === dayStr || (s.date && s.date.startsWith(dayStr))) && s.time === '10:00' && s.available);
    if (stillReserved) {
      console.log('  OK - Créneau toujours réservé pour l\'Undo\n');
      passed++;
    } else {
      console.log('  ECHEC - Créneau devrait être réservé pendant 10 min. Slots:', slotsRes.body.filter((s) => s.time === '10:00'), '\n');
      failed++;
    }

    console.log('Test 3: Étanchéité - médecin ne voit que ses rendez-vous');
    const tokenD1 = await login('doc1@test.com', 'password123');
    await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${token1}`)
      .send({ doctorId: d1.id, date_time: futureSlot(21), motif: 'RDV D1' });
    await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${token2}`)
      .send({ doctorId: d2.id, date_time: futureSlot(28), motif: 'RDV D2' });
    const doc1Appts = await request(app)
      .get('/api/appointments/doctor')
      .set('Authorization', `Bearer ${tokenD1}`);
    const onlyD1 = doc1Appts.body.every((a) => a.doctorId === d1.id);
    if (onlyD1) {
      console.log('  OK - Médecin ne voit que ses RDV\n');
      passed++;
    } else {
      console.log('  ECHEC - Médecin voit des RDV d\'autres médecins:', doc1Appts.body, '\n');
      failed++;
    }

    console.log('--- Résultat ---');
    console.log('Passés:', passed, '| Échoués:', failed);
    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Erreur:', err);
    process.exit(1);
  }
}

runTests();
