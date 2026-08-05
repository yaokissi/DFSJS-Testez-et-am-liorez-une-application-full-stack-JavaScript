# Yoga Studio Management System

Une application web full-stack de gestion pour un studio de yoga, incluant la planification de sessions, la gestion des professeurs, l'authentification et l'inscription des utilisateurs.

---

## Stack Technique

### Back-End
- **Runtime** : Node.js 22 LTS
- **Framework** : Express.js 4.x (Architecture 3-Tiers : Routes ➔ Contrôleurs ➔ Services ➔ Repositories)
- **Langage** : TypeScript 5.4+ (Mode strict)
- **ORM & BDD** : Prisma ORM & PostgreSQL 16
- **Validation & Sécurité** : Zod (DTOs), JWT (Authentification), bcrypt (Hachage de mots de passe)
- **Tests** : Vitest, Supertest, @vitest/coverage-v8

### Front-End
- **Framework** : React 19 (Hooks uniquement)
- **Langage** : TypeScript 5.9+ (Mode strict)
- **Build Tool** : Vite 7.x
- **Styles** : Vanilla CSS & TailwindCSS 4.x
- **Routage & HTTP** : React Router 6.x, Axios
- **Tests** : Vitest, React Testing Library, jsdom, Cypress (E2E), Mochawesome Reporter

### Infrastructure
- **Conteneurisation** : Docker & Docker Compose
- **Base de données** : PostgreSQL 16 (conteneurisé)

---

## Fonctionnalités

### Authentification
- Inscription de nouvel utilisateur
- Connexion avec génération de token JWT

### Gestion des Sessions de Yoga
- Consultation de la liste de tous les cours
- Visualisation des détails d'un cours
- Création de nouvelles sessions (Réservé à l'administrateur)
- Modification des sessions (Réservé à l'administrateur)
- Suppression des sessions (Réservé à l'administrateur)
- Inscription (`Join`) et Désinscription (`Leave`) des élèves

### Professeurs (Teachers)
- Consultation de la liste des professeurs
- Détails d'un professeur

### Profil Utilisateur
- Consultation de son propre profil
- Suppression de son compte utilisateur

---

## Rapports de Couverture de Test (Test Coverage)

Le projet respecte et dépasse largement l'exigence minimale de **80% de couverture de code** sur tous les indicateurs (hors DTOs / schémas Zod du backend).

### 1. Front-End (Tests Unitaires & d'Intégration - Vitest)
- **Nombre de tests** : 63 tests réussis (100% pass)
- **Rapport HTML** : `frontend/coverage/index.html`

| Indicateur | Seuil exigé | Résultat obtenu | Statut |
| :--- | :---: | :---: | :---: |
| **Instructions (Statements)** | 80.00% | **97.02%** | ✅ VALIDE |
| **Conditions (Branches)** | 80.00% | **89.31%** | ✅ VALIDE |
| **Fonctions (Functions)** | 80.00% | **100.00%** | ✅ VALIDE |
| **Lignes (Lines)** | 80.00% | **98.49%** | ✅ VALIDE |

### 2. Front-End (Tests End-to-End - Cypress)
- **Nombre de tests** : 15 scénarios E2E réussis sur 7 specs (100% pass)
- **Rapport HTML** : `frontend/cypress/reports/index.html` (Mochawesome HTML Report)
- **Couverture fonctionnelle** : Authentification, Profil & Suppression, Consultation des sessions, Mode Administrateur (CRUD), Inscription/Désinscription.

### 3. Back-End (Tests Unitaires & d'Intégration API - Vitest & Supertest)
- **Nombre de tests** : 106 tests réussis (100% pass)
- **Rapport HTML** : `backend/coverage/index.html`
- **Exclusion** : Schémas Zod / DTOs (`src/dto/**`) exclus du calcul conformément aux consignes.

| Indicateur | Seuil exigé | Résultat obtenu | Statut |
| :--- | :---: | :---: | :---: |
| **Instructions (Statements)** | 80.00% | **98.83%** | ✅ VALIDE |
| **Conditions (Branches)** | 80.00% | **95.42%** | ✅ VALIDE |
| **Fonctions (Functions)** | 80.00% | **98.68%** | ✅ VALIDE |
| **Lignes (Lines)** | 80.00% | **98.70%** | ✅ VALIDE |

---

## Préréquis

- **Node.js** v22 LTS ou supérieur
- **Docker** et Docker Compose
- **npm** (v10 ou supérieur)

---

## Installation & Configuration

### 1. Cloner le dépôt
```bash
git clone https://github.com/yaokissi/DFSJS-Testez-et-am-liorez-une-application-full-stack-JavaScript.git
cd DFSJS-Testez-et-am-liorez-une-application-full-stack-JavaScript
```

### 2. Installer les dépendances Back-End
```bash
cd backend
npm install
```

### 3. Installer les dépendances Front-End
```bash
cd ../frontend
npm install
```

### 4. Variables d'environnement
Créez un fichier `.env` dans le dossier `backend` :
```bash
cd ../backend
cp .env.example .env
```
Configuration par défaut (`backend/.env`) :
```env
DATABASE_URL="postgresql://yogauser:yogapass@localhost:5432/yogastudio"
JWT_SECRET="your-secret-key-change-me-in-production"
PORT=8080
NODE_ENV=development
```

### 5. Démarrer PostgreSQL avec Docker
À la racine du projet :
```bash
docker-compose up -d
```

### 6. Exécuter les migrations et le Seed de la Base de Données
Dans le dossier `backend` :
```bash
cd backend
npm run prisma:migrate
npm run prisma:seed
```

---

## Identifiants par Défaut (Default Credentials)

- 👑 **Utilisateur Administrateur** :
  - **Email** : `yoga@studio.com`
  - **Mot de passe** : `test!1234`

- 👤 **Utilisateur Standard** :
  - **Email** : `user@test.com`
  - **Mot de passe** : `test!1234`

---

## Lancement de l'Application

### Démarrer le Back-End (Terminal 1)
```bash
cd backend
npm run dev
```
L'API REST est accessible sur `http://localhost:8080`.

### Démarrer le Front-End (Terminal 2)
```bash
cd frontend
npm run dev
```
L'application Web est accessible sur `http://localhost:3000`.

---

## Exécution des Tests & Rapports

### 1. Tests Front-End (Vitest + React Testing Library)
```bash
cd frontend
npm run test:run        # Exécute tous les 63 tests unitaires et d'intégration
npm run test:coverage   # Génère le rapport de couverture HTML (frontend/coverage/index.html)
```

### 2. Tests End-to-End (Cypress)
```bash
cd frontend
npm run cypress:run     # Exécute les 15 tests E2E et génère le rapport HTML (frontend/cypress/reports/index.html)
npm run cypress:open    # Ouvre l'interface interactive de Cypress
```

### 3. Tests Back-End (Vitest + Supertest)
```bash
cd backend
npm run test:run        # Exécute tous les 106 tests unitaires & d'intégration API
npm run test:coverage   # Génère le rapport de couverture HTML (backend/coverage/index.html)
```

---

## Endpoints API

### Authentification
- `POST /api/auth/register` - Inscription d'un nouvel utilisateur
- `POST /api/auth/login` - Connexion et génération du token JWT

### Sessions
- `GET /api/session` - Récupérer toutes les sessions (Protégé)
- `GET /api/session/:id` - Récupérer une session par ID (Protégé)
- `POST /api/session` - Créer une session (Admin uniquement)
- `PUT /api/session/:id` - Modifier une session (Admin uniquement)
- `DELETE /api/session/:id` - Supprimer une session (Admin uniquement)
- `POST /api/session/:id/participate/:userId` - S'inscrire à une session (Protégé)
- `DELETE /api/session/:id/participate/:userId` - Se désinscrire d'une session (Protégé)

### Professeurs (Teachers)
- `GET /api/teacher` - Liste de tous les professeurs (Protégé)
- `GET /api/teacher/:id` - Détails d'un professeur (Protégé)

### Utilisateurs
- `GET /api/user/:id` - Obtenir les données d'un profil (Protégé)
- `DELETE /api/user/:id` - Supprimer son compte (Protégé)

---

## Schéma de la Base de Données (Prisma)

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  firstName String
  lastName  String
  password  String
  admin     Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  sessions  SessionParticipation[]
}

model Teacher {
  id        Int      @id @default(autoincrement())
  firstName String
  lastName  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  sessions  Session[]
}

model Session {
  id          Int       @id @default(autoincrement())
  name        String
  date        DateTime
  description String
  teacherId   Int
  teacher     Teacher   @relation(fields: [teacherId], references: [id])
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  participants SessionParticipation[]
}

model SessionParticipation {
  sessionId Int
  userId    Int
  session   Session @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  user      User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([sessionId, userId])
}
```

---

## Scripts de Développement (Development Scripts)

### Back-End
- `npm run dev` : Démarrage du serveur avec nodemon & ts-node
- `npm run build` : Compilation TypeScript vers JavaScript
- `npm start` : Lancement du serveur en production
- `npm run test` : Lancement interactif de Vitest
- `npm run test:run` : Exécution unique des tests back-end
- `npm run test:coverage` : Génération du rapport de couverture de code
- `npm run prisma:generate` : Génération du client Prisma
- `npm run prisma:migrate` : Exécution des migrations BDD
- `npm run prisma:seed` : Seeder la base de données
- `npm run prisma:studio` : Ouverture de l'interface Prisma Studio

### Front-End
- `npm run dev` : Démarrage du serveur de dev Vite sur port 3000
- `npm run build` : Build de production
- `npm run test` : Lancement interactif de Vitest
- `npm run test:run` : Exécution unique des tests unitaires & d'intégration
- `npm run test:coverage` : Génération du rapport de couverture Front-End
- `npm run cypress:open` : Interface interactive Cypress
- `npm run cypress:run` : Exécution headless des tests E2E + rapport HTML

---

## Structure du Projet

```
DFSJS-Testez-et-am-liorez-une-application-full-stack-JavaScript/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Contrôleurs HTTP (Supertest)
│   │   ├── services/         # Logique métier (unitaires Vitest)
│   │   ├── repositories/     # Requêtes Prisma DB
│   │   ├── middleware/       # JWT Auth & Error Handler
│   │   ├── dto/              # Schémas Zod
│   │   └── app.ts            # Application Express
│   ├── prisma/
│   │   ├── schema.prisma     # Schéma de BDD
│   │   └── seed.ts           # Seeder
│   ├── coverage/             # Rapport HTML de couverture Back-End
│   └── vitest.config.ts      # Config Vitest Back-End
├── frontend/
│   ├── src/
│   │   ├── pages/            # Composants React de pages & tests unitaires/intégration
│   │   ├── components/       # Composants réutilisables (Navbar)
│   │   └── services/         # Service d'API Axios
│   ├── cypress/
│   │   ├── e2e/              # 7 fichiers de tests E2E Cypress
│   │   └── reports/          # Rapport HTML Mochawesome Cypress
│   ├── coverage/             # Rapport HTML de couverture Front-End
│   └── cypress.config.ts     # Config Cypress
├── docker-compose.yml
└── README.md
```

---

## Dépannage (Troubleshooting)

### Problème de connexion à la Base de Données
```bash
# Vérifier si PostgreSQL tourne
docker ps

# Redémarrer PostgreSQL
docker-compose restart postgres

# Voir les logs Docker
docker-compose logs postgres
```

### Port déjà utilisé (8080 ou 3000)
```bash
# Trouver le processus occupant le port 8080 ou 3000
lsof -i :8080
lsof -i :3000

# Arrêter le processus
kill -9 <PID>
```

### Problèmes avec Prisma
```bash
# Réinitialiser la base de données (ATTENTION : supprime toutes les données)
npx prisma migrate reset

# Régénérer le client Prisma
npx prisma generate
```

---

## Contributing

Veuillez suivre le style de code existant et vous assurer que tous les tests passent avant de soumettre des modifications.

---

## Licence

MIT

