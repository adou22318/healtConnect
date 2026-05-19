# HealthConnect

Système de prise de rendez-vous médicaux — PRD v2.0

## Stack technique

- **Backend** : Node.js, Express, Sequelize, MySQL
- **Frontend** : React, Vite, React Router, React Hot Toast

## Installation

### Prérequis

- Node.js 18+
- MySQL 8+

### Configuration

1. Créer la base de données MySQL :
```sql
CREATE DATABASE healthconnect;
```

2. Copier `backend/.env.example` vers `backend/.env` et renseigner les variables (DB_USER, DB_PASSWORD, JWT_SECRET).

3. Installer les dépendances et lancer les migrations :
```bash
cd backend && npm install && npm run migrate
```

4. (Optionnel) Peupler la base avec des données de test :
```bash
cd backend && npm run seed
```

Comptes de test après seed :
- Patient : `patient@test.com` / `password123`
- Médecin : `dr.martin@test.com` / `password123`

### Lancement

```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

- Backend : http://localhost:3000
- Frontend : http://localhost:5173

### Tests d'acceptation

Les tests vérifient les 3 critères du PRD :
1. **Collision** : rejet (409) lors d'une double réservation sur le même créneau
2. **Annulation** : le créneau est libéré instantanément
3. **Étanchéité** : un médecin ne voit que ses propres rendez-vous

```bash
cd backend && npm run test
```

*Nécessite MySQL configuré et accessible.*

## API

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/auth/patient/register | Inscription patient |
| POST | /api/auth/login | Connexion |
| GET | /api/doctors?specialty=&search= | Liste médecins |
| GET | /api/doctors/:id/slots?week= | Créneaux disponibles |
| POST | /api/appointments | Créer RDV (auth patient) |
| PATCH | /api/appointments/:id/cancel | Annuler RDV |
| GET | /api/appointments/my | Mes RDV (patient) |
| GET | /api/appointments/doctor | Mes RDV (médecin) |
