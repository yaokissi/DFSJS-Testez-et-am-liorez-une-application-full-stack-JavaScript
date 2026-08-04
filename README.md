# 🧘 Yoga Studio Management System

Une application web full-stack de gestion pour un studio de yoga, incluant la planification de sessions, la gestion des professeurs, l'authentification et l'inscription des utilisateurs.

---

## 🛠️ Stack Technique

### Back-End
- **Runtime** : Node.js 22 LTS
- **Framework** : Express.js 4.x (Architecture 3-Tiers : Routes ➔ Contrôleurs ➔ Services ➔ Repositories)
- **Langage** : TypeScript (Mode strict)
- **ORM & BDD** : Prisma ORM & PostgreSQL 16
- **Validation & Sécurité** : Zod (DTOs), JWT (Authentication), bcrypt (Hachage de mot de passe)
- **Tests** : Vitest, Supertest, @vitest/coverage-v8

### Front-End
- **Framework** : React 19 (Hooks uniquement)
- **Langage** : TypeScript (Mode strict)
- **Build Tool** : Vite 7.x
- **Styles** : Vanilla CSS & TailwindCSS 4.x
- **Routage & HTTP** : React Router 6.x, Axios
- **Tests** : Vitest, React Testing Library, jsdom, Cypress (E2E), mochawesome

---

## 📊 Rapports de Couverture de Test (Test Coverage)

Le projet respecte et dépasse largement l'exigence minimale de **80% de couverture de code** sur tous les indicateurs (hors DTOs / schémas Zod du backend).

### 🟢 1. Front-End (Tests Unitaires & d'Intégration - Vitest)
- **Nombre de tests** : 63 tests réussis (100% pass)
- **Rapport HTML** : `frontend/coverage/index.html`

| Indicateur | Seuil exigé | Résultat obtenu | Statut |
| :--- | :---: | :---: | :---: |
| **Instructions (Statements)** | 80.00% | **97.02%** | ✅ VALIDE |
| **Conditions (Branches)** | 80.00% | **89.31%** | ✅ VALIDE |
| **Fonctions (Functions)** | 80.00% | **100.00%** | ✅ VALIDE |
| **Lignes (Lines)** | 80.00% | **98.49%** | ✅ VALIDE |

---

### 🟢 2. Front-End (Tests End-to-End - Cypress)
- **Nombre de tests** : 15 scénarios E2E réussis sur 7 specs (100% pass)
- **Rapport HTML** : `frontend/cypress/reports/index.html` (Mochawesome HTML Report)
- **Couverture fonctionnelle** : Auth (Login/Register/Logout), Gestion de profil & Suppression, Consultation des sessions, Droits Administrateur (Création/Édition/Suppression), Inscription/Désinscription des élèves.

---

### 🟢 3. Back-End (Tests Unitaires & d'Intégration API - Vitest & Supertest)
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

## 🚀 Préréquis

- **Node.js** v22 LTS ou supérieur
- **Docker** & Docker Compose (pour PostgreSQL)
- **npm** (v10 ou supérieur)

---

## ⚙️ Installation du Projet

### 1. Cloner le projet
```bash
git clone https://github.com/yaokissi/DFSJS-Testez-et-am-liorez-une-application-full-stack-JavaScript.git
cd DFSJS-Testez-et-am-liorez-une-application-full-stack-JavaScript
```

### 2. Installer les dépendances du Back-End
```bash
cd backend
npm install
```

### 3. Installer les dépendances du Front-End
```bash
cd ../frontend
npm install
```

### 4. Configurer les variables d'environnement
Créez un fichier `.env` dans le dossier `backend` :
```bash
cd ../backend
cp .env.example .env
```
Contenu par défaut du fichier `backend/.env` :
```env
DATABASE_URL="postgresql://yogauser:yogapass@localhost:5432/yogastudio"
JWT_SECRET="your-secret-key-change-me-in-production"
PORT=8080
NODE_ENV=development
```

---

## 🗄️ Initialisation de la Base de Données

### 1. Démarrer le conteneur PostgreSQL Docker
À la racine du projet :
```bash
docker-compose up -d
```

### 2. Exécuter les migrations Prisma & Seeder la BDD
Dans le dossier `backend` :
```bash
cd backend
npm run prisma:migrate
npm run prisma:seed
```

Comptes créés par le seeder :
- 👑 **Administrateur** : `yoga@studio.com` / `test!1234`
- 👤 **Utilisateur Standard** : `user@test.com` / `test!1234`

---

## 🖥️ Lancement de l'Application

### 1. Démarrer le serveur Back-End (Terminal 1)
```bash
cd backend
npm run dev
```
L'API REST s'exécute sur `http://localhost:8080`.

### 2. Démarrer l'application Front-End (Terminal 2)
```bash
cd frontend
npm run dev
```
Le client Web s'exécute sur `http://localhost:3000`.

---

## 🧪 Exécution des Tests & Génération des Rapports

### 📱 1. Tests Front-End (Vitest + React Testing Library)
Dans le dossier `frontend` :
```bash
cd frontend
npm run test:run        # Exécute tous les 63 tests unitaires & d'intégration
npm run test:coverage   # Génère le rapport de couverture (frontend/coverage/index.html)
```

### 🌐 2. Tests End-to-End Front-End (Cypress)
Dans le dossier `frontend` :
```bash
cd frontend
npm run cypress:run     # Lance les 15 tests E2E et génère le rapport Mochawesome (frontend/cypress/reports/index.html)
npm run cypress:open    # Ouvre l'interface graphique interactive de Cypress
```

### ⚙️ 3. Tests Back-End (Vitest + Supertest)
Dans le dossier `backend` :
```bash
cd backend
npm run test:run        # Exécute tous les 106 tests unitaires & d'intégration API
npm run test:coverage   # Génère le rapport de couverture (backend/coverage/index.html)
```

---

## 📂 Structure du Projet

```
.
├── backend/
│   ├── src/
│   │   ├── controllers/      # Contrôleurs HTTP (intégration Supertest)
│   │   ├── services/         # Logique métier (unitaires Vitest)
│   │   ├── repositories/     # Requêtes Prisma DB
│   │   ├── middleware/       # Middlewares JWT & Gestion des erreurs
│   │   ├── dto/              # Schémas Zod (exclus de la couverture)
│   │   └── app.ts            # Configuration Express
│   ├── prisma/               # Schéma Prisma & fichier de seed
│   ├── coverage/             # Rapport de couverture Back-End
│   └── vitest.config.ts      # Config Vitest Back-End (seuil 80%)
├── frontend/
│   ├── src/
│   │   ├── pages/            # Composants React de pages & tests unitaires/intégration
│   │   ├── components/       # Composants réutilisables (Navbar, etc.)
│   │   └── services/         # Appel d'API Axios
│   ├── cypress/
│   │   ├── e2e/              # 7 fichiers de spécifications E2E Cypress
│   │   └── reports/          # Rapport HTML Mochawesome Cypress
│   ├── coverage/             # Rapport de couverture Front-End
│   └── cypress.config.ts     # Config Cypress & reporter HTML
├── docker-compose.yml
└── README.md
```

---

## 📜 Licence

MIT - Projet réalisé dans le cadre de la formation OpenClassrooms (Développeur Full-Stack JavaScript).
