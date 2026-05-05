# FlexMatch - Architecture Logique et Physique

## Table des Matières
1. [Vue d'Ensemble](#vue-densemble)
2. [Architecture Logique](#architecture-logique)
3. [Architecture Physique](#architecture-physique)
4. [Technologies et Stack](#technologies-et-stack)
5. [Flux de Données](#flux-de-données)
6. [Sécurité et Authentification](#sécurité-et-authentification)
7. [Déploiement et Infrastructure](#déploiement-et-infrastructure)

---

## Vue d'Ensemble

**FlexMatch** est une plateforme SaaS d'intelligence artificielle permettant la gestion complète de salles de sport, la réservation de cours, et la recommandation d'équipements basée sur l'IA. 

### Objectifs Principaux
- 🏋️ Connecter les propriétaires de salles de sport avec les clients
- 🤖 Fournir des prédictions IA sur les revenus et la capacité
- 📊 Offrir un tableau de bord d'administration complet
- 🔐 Garantir la sécurité des données et des transactions

### Acteurs Principaux
| Acteur | Rôle |
|--------|------|
| **Client** | Découvre les salles, réserve des cours, reçoit des recommandations |
| **Propriétaire de Salle** | Gère sa salle, ses services, sa capacité, ses revenus |
| **Admin** | Supervise la plateforme, gère les utilisateurs et les disputes |

---

## Architecture Logique

### 1. Structure en Couches

```
┌─────────────────────────────────────────────────────┐
│           COUCHE PRÉSENTATION (Frontend)            │
│        React.js + Tailwind CSS + React Router       │
└─────────────────────────────────────────────────────┘
                          ↕ HTTP/REST
┌─────────────────────────────────────────────────────┐
│         COUCHE API (Backend Express)                │
│  Routing, Middleware, Validation, Rate Limiting     │
└─────────────────────────────────────────────────────┘
                          ↕ 
┌─────────────────────────────────────────────────────┐
│      COUCHE MÉTIER (Business Logic)                 │
│  Controllers, Services, Règles métier, Validation   │
└─────────────────────────────────────────────────────┘
                          ↕ 
┌─────────────────────────────────────────────────────┐
│      COUCHE DONNÉES (Persistence)                   │
│  MongoDB, Mongoose ORM, Requêtes optimisées         │
└─────────────────────────────────────────────────────┘
                          ↕ 
┌─────────────────────────────────────────────────────┐
│         COUCHE IA (Python/FastAPI)                  │
│  Prédiction revenus, Estimation capacité, ML        │
└─────────────────────────────────────────────────────┘
```

### 2. Architecture Modulaire - Backend

#### **A. Module d'Authentification (routes/auth.js)**
```
Fonctionnalités:
├── Enregistrement avec OTP par email
├── Authentification JWT (Token + Refresh)
├── Authentification Google OAuth 2.0
├── Récupération de mot de passe
├── Gestion des sessions
└── Déconnexion avec invalidation du token
```

**Points d'Entrée:**
- `POST /api/auth/register` - Créer un compte
- `POST /api/auth/verify-otp` - Vérifier le code OTP
- `POST /api/auth/login` - Connexion
- `POST /api/auth/refresh` - Rafraîchir le token
- `POST /api/auth/google` - Connexion Google
- `POST /api/auth/forgot-password` - Demande de réinitialisation
- `POST /api/auth/reset-password` - Réinitialiser le mot de passe

#### **B. Module Salles de Sport (routes/gyms.js)**
```
Fonctionnalités:
├── Gestion des profils de salles
├── Gestion des services (cours, équipements)
├── Gestion de la capacité et des créneaux horaires
├── Recherche et filtrage par géolocalisation
├── Statistiques et analytics
└── Import de données (CSV pour les gyms)
```

**Points d'Entrée:**
- `GET /api/gyms` - Lister les salles
- `POST /api/gyms` - Créer une salle (propriétaire)
- `PUT /api/gyms/:id` - Mettre à jour une salle
- `GET /api/gyms/:id/services` - Récupérer les services
- `POST /api/gyms/:id/services` - Ajouter un service

#### **C. Module Réservations (routes/bookings.js)**
```
Fonctionnalités:
├── Création de réservations
├── Annulation de réservations
├── Historique des réservations
├── Validation de capacité
├── Notifications de confirmation
└── Gestion des créneaux horaires
```

**Points d'Entrée:**
- `POST /api/bookings` - Créer une réservation
- `GET /api/bookings/my-bookings` - Mes réservations
- `DELETE /api/bookings/:id` - Annuler une réservation
- `PUT /api/bookings/:id` - Modifier une réservation

#### **D. Module Services (routes/services.js)**
```
Fonctionnalités:
├── Gestion des types de services (cours, équipements)
├── Tarification par service
├── Disponibilité des services
├── Classification des services
└── Détails descriptifs
```

#### **E. Module Paiements (routes/payments.js)**
```
Intégrations:
├── Stripe (paiements par carte)
├── PayPal (paiements alternatifs)
├── Gestion des factures
├── Webhooks pour événements de paiement
└── Rapports de transactions
```

**Points d'Entrée:**
- `POST /api/payments/intent` - Créer une intention de paiement
- `POST /api/payments/webhook/stripe` - Webhook Stripe
- `GET /api/payments/history` - Historique des paiements

#### **F. Module IA (routes/ai.js)**
```
Fonctionnalités:
├── Prédictions de revenus (Revenue Forecasting)
├── Estimation de capacité (Capacity Estimation)
├── Recommandations personnalisées (Collaborative Filtering)
├── Analyse des tendances
└── Chat assistant IA
```

**Points d'Entrée:**
- `POST /api/ai/forecast-revenue` - Prédire les revenus
- `POST /api/ai/estimate-capacity` - Estimer la capacité
- `GET /api/ai/recommendations` - Obtenir des recommandations
- `POST /api/ai/chat` - Converser avec l'assistant IA

#### **G. Module Admin (routes/admin.js)**
```
Fonctionnalités:
├── Supervision de tous les utilisateurs
├── Gestion des disputes
├── Rapport global des revenus
├── Modération de contenu
├── Gestion des comptes
└── Analytics système
```

#### **H. Module Client (routes/client.js)**
```
Fonctionnalités:
├── Profil client
├── Préférences personnelles
├── Historique de recherche
├── Wishlist de salles
└── Paramètres de notification
```

### 3. Architecture Modulaire - Frontend

#### **Structure des Composants React**
```
src/
├── pages/
│   ├── LoginPage.jsx          # Page de connexion
│   ├── RegisterPage.jsx       # Page d'enregistrement
│   ├── Dashboard.jsx          # Tableau de bord
│   ├── GymsPage.jsx           # Liste des salles
│   ├── GymDetailsPage.jsx     # Détails d'une salle
│   ├── BookingsPage.jsx       # Mes réservations
│   ├── AdminDashboard.jsx     # Interface admin
│   └── NotFoundPage.jsx       # 404
│
├── components/
│   ├── AuthGuard.jsx          # Protection des routes
│   ├── Header.jsx             # En-tête
│   ├── Footer.jsx             # Pied de page
│   ├── GymCard.jsx            # Carte de salle
│   ├── BookingForm.jsx        # Formulaire de réservation
│   ├── Map.jsx                # Carte Google Maps
│   ├── PaymentForm.jsx        # Formulaire de paiement Stripe
│   └── Navbar.jsx             # Navigation
│
├── contexts/
│   ├── AuthContext.jsx        # Contexte d'authentification
│   ├── UserContext.jsx        # Contexte utilisateur
│   ├── BookingContext.jsx     # Contexte réservations
│   └── ThemeContext.jsx       # Contexte du thème (dark/light)
│
├── services/
│   ├── api.js                 # Client Axios configuré
│   ├── authService.js         # Service d'authentification
│   ├── gymService.js          # Service des salles
│   ├── bookingService.js      # Service des réservations
│   ├── paymentService.js      # Service des paiements
│   └── aiService.js           # Service IA
│
└── styles/
    ├── designSystem.js        # Design tokens Tailwind
    └── *.css                  # Styles globaux
```

#### **Flux de Composants**
```
App.jsx
├── AuthContext
├── UserContext
├── Router
│   ├── Route: /login           → LoginPage
│   ├── Route: /register        → RegisterPage
│   ├── Route: /                → Dashboard
│   ├── Route: /gyms            → GymsPage
│   ├── Route: /gyms/:id        → GymDetailsPage
│   ├── Route: /bookings        → BookingsPage
│   └── Route: /admin           → AdminDashboard (Protected)
```

### 4. Architecture Modulaire - IA (Python)

```
flexmatch-ai/
├── main.py                     # Point d'entrée FastAPI
├── models/
│   ├── capacity_estimation.py  # Modèle d'estimation de capacité
│   ├── chat_assistant.py       # Assistant IA conversationnel
│   ├── peak_hours.py           # Analyse des heures de pointe
│   ├── revenue_forecasting.py  # Prédiction des revenus
│   └── recommendations.py      # Système de recommandations
│
├── data/
│   ├── gyms_live.csv           # Données d'entraînement des salles
│   └── ...
│
└── seed.py                      # Script de peuplement des données
```

#### **Modèles IA Disponibles**
| Modèle | Entrée | Sortie | Algorithme |
|--------|--------|--------|-----------|
| **Revenue Forecasting** | Historique des revenus, saisonnalité | Prédictions futures | ARIMA / Prophet |
| **Capacity Estimation** | Nombre de réservations, heure | Taux d'utilisation estimé | Regression / LSTM |
| **Peak Hours** | Données temporelles | Heures de pointe | Clustering / Time Series |
| **Recommendations** | Historique utilisateur | Salles recommandées | Collaborative Filtering |
| **Chat Assistant** | Question utilisateur | Réponse texte | NLP / Language Model |

---

## Architecture Physique

### 1. Infrastructure de Déploiement

```
┌─────────────────────────────────────────────────────────┐
│              INTERNET / CLIENT BROWSER                  │
└─────────────────────────────────────────────────────────┘
                            ↓ HTTPS
┌─────────────────────────────────────────────────────────┐
│         NGINX / LOAD BALANCER (optional)                │
│         - SSL/TLS Termination                           │
│         - Compression gzip                              │
│         - Routing vers services                         │
└─────────────────────────────────────────────────────────┘
            ↓                       ↓                   ↓
┌──────────────────┐   ┌──────────────────┐  ┌──────────────────┐
│  FRONTEND (CDN)  │   │  BACKEND NODE    │  │  IA API SERVICE  │
│                  │   │  Express.js      │  │  FastAPI/Python  │
│  React.js SPA    │   │  Port: 3001      │  │  Port: 8000      │
│  Static Assets   │   │  Multiple Workers│  │                  │
│  Port: 5000      │   │  (PM2/Docker)    │  │                  │
└──────────────────┘   └──────────────────┘  └──────────────────┘
                                ↓
                    ┌──────────────────────────┐
                    │  BASE DE DONNÉES         │
                    │  MongoDB (Port: 27017)   │
                    │  - Collections indexées  │
                    │  - Réplication (Prod)    │
                    │  - Backup automatique    │
                    └──────────────────────────┘
```

### 2. Services Externes Intégrés

```
┌─────────────────────────────────────────────────────────┐
│         SERVICES EXTERNES & APIs TIERS                  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Google APIs                                            │
│  ├── OAuth 2.0 Authentication                          │
│  ├── Google Maps API (Géolocalisation)                 │
│  └── Google Cloud Storage (Images)                      │
│                                                         │
│  Stripe                                                │
│  ├── Payment Processing                                │
│  └── Webhook Events                                    │
│                                                         │
│  Email Service                                         │
│  ├── Mailtrap (Développement)                          │
│  └── SMTP Production                                   │
│                                                         │
│  Analytics                                             │
│  ├── Google Analytics                                  │
│  └── Custom Logging                                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 3. Topologie Réseau - Développement

```
LOCAL MACHINE
├── Port 5000  → Frontend (Vite Dev Server)
├── Port 3001  → Backend (Node.js Express)
├── Port 8000  → IA API (FastAPI)
├── Port 27017 → MongoDB (Local Instance)
└── Localhost  → Toutes les communications
```

### 4. Topologie Réseau - Production (DigitalOcean)

```
┌──────────────────────────────────────────────────────────┐
│  DOMAIN: flexmatchapp.com                                │
│  CDN: CloudFlare / DigitalOcean Spaces (Static Assets)  │
└──────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────────────────────────────────────────────┐
│  LOAD BALANCER / REVERSE PROXY                           │
│  - SSL/TLS Certificate (Let's Encrypt)                  │
│  - DDoS Protection                                       │
└──────────────────────────────────────────────────────────┘
            ↓                          ↓                ↓
┌────────────────────┐  ┌────────────────────┐  ┌─────────────────┐
│ App Server 1       │  │ App Server 2       │  │ IA Server       │
│ Node.js (Ubuntu)   │  │ Node.js (Ubuntu)   │  │ Python (Ubuntu) │
│ PM2 / Docker       │  │ PM2 / Docker       │  │ Docker          │
│ 2GB RAM min        │  │ 2GB RAM min        │  │ 4GB RAM min     │
└────────────────────┘  └────────────────────┘  └─────────────────┘
                                ↓
                  ┌─────────────────────────────┐
                  │  MongoDB Atlas / Managed    │
                  │  - Cluster Répliqué (3x)    │
                  │  - Automatic Failover       │
                  │  - Daily Backups            │
                  │  - Point-in-time Recovery   │
                  └─────────────────────────────┘
                                ↓
                  ┌─────────────────────────────┐
                  │  Cloud Storage              │
                  │  - Images (DigitalOcean     │
                  │    Spaces / S3)             │
                  │  - Backups Database         │
                  └─────────────────────────────┘
```

---

## Technologies et Stack

### Frontend
```yaml
Framework:
  - React.js 18.x (library)
  - Vite (build tool, dev server)

UI/Styling:
  - Tailwind CSS v3 (utility-first CSS)
  - Lucide React (icons)
  - Custom CSS modules

Routing:
  - React Router DOM v6

State Management:
  - React Context API
  - localStorage (persistence)

HTTP Client:
  - Axios (with interceptors for JWT, retries)

Payment Integration:
  - @stripe/react-stripe-js
  - Stripe.js

Build & Dev:
  - Node.js (v18+)
  - npm/yarn

Development Server:
  - Vite (HMR, fast build)
  - Port: 5000

Production Build:
  - Static bundle (dist/)
  - Served via NGINX
```

### Backend
```yaml
Runtime:
  - Node.js v18+
  - Express.js v4.21+

Database:
  - MongoDB v8.0
  - Mongoose v8.7+ (ODM)

Authentication:
  - JWT (jsonwebtoken v9.x)
  - bcryptjs (password hashing)
  - google-auth-library (OAuth)

Security:
  - Helmet (HTTP headers)
  - CORS (cross-origin)
  - Rate Limiting (express-rate-limit)
  - Input Sanitization (express-mongo-sanitize)
  - Validator (express-validator)

Payments:
  - Stripe SDK v22.1+

Email:
  - Nodemailer v6.9+

Logging:
  - Pino v9.5+ (structured logging)
  - Morgan (HTTP logging)

Process Management (Dev):
  - Nodemon (auto-reload)

Process Management (Prod):
  - PM2 (clustering, monitoring)

API Documentation:
  - Postman collection

Code Quality:
  - ESLint (linting)
  - Prettier (formatting)
```

### IA/ML
```yaml
Framework:
  - FastAPI v0.115+ (async API)
  - Uvicorn (ASGI server)

Data Processing:
  - Pandas v2.2.3 (data manipulation)
  - NumPy v1.26.4 (numerical computing)

ML/AI:
  - scikit-learn v1.5.2 (traditional ML)
  - Potential: TensorFlow/PyTorch (deep learning)

Database Connection:
  - pymongo v4.10+ (direct MongoDB access)

Configuration:
  - python-dotenv (environment variables)
  - pydantic v2.9+ (data validation)

HTTP Client:
  - httpx v0.28+ (async requests)

Time Series:
  - Prophet (revenue forecasting)
  - LSTM potential (capacity prediction)

Port: 8000
```

### Infrastructure & DevOps
```yaml
Containerization:
  - Docker (optional, for consistency)
  - Docker Compose (multi-service orchestration)

Hosting:
  - DigitalOcean (cloud VPS)
  - MongoDB Atlas (managed database)

Reverse Proxy:
  - NGINX (SSL, load balancing)

SSL/TLS:
  - Let's Encrypt (free certificates)

Domain & DNS:
  - Custom domain: flexmatchapp.com
  - CloudFlare / DigitalOcean DNS

Monitoring & Logging:
  - PM2 Plus (monitoring)
  - Sentry (error tracking)
  - Custom logging (Pino)

CI/CD (Optional):
  - GitHub Actions
  - Automated tests
  - Auto-deployment on push
```

---

## Flux de Données

### 1. Flux Authentification

```
CLIENT BROWSER                  BACKEND API                  DATABASE
      │                              │                            │
      ├─ POST /register ─────────→ │                            │
      │  (email, password)           │                            │
      │                              ├─ Validate input           │
      │                              ├─ Hash password ────────→ │
      │                              ├─ Create user record  │
      │                              ├─ Generate OTP            │
      │                              ├─ Send email (Mailtrap)   │
      │                              │                            │
      ├─ POST /verify-otp ────────→ │                            │
      │  (email, otp)                ├─ Validate OTP ─────────→ │
      │                              │  Check user        │
      │                              │                            │
      ├─ POST /login ─────────────→ │                            │
      │  (email, password)           ├─ Find user ────────────→ │
      │                              │                            │
      │                              ├─ Verify password (bcrypt) │
      │                              ├─ Generate JWT token       │
      │← JWT token ─────────────────┤← Return token             │
      │                              │ (Access + Refresh)        │
      │                              │                            │
   (Store token in localStorage)                                  │
```

### 2. Flux Réservation

```
CLIENT                    FRONTEND                   BACKEND              DATABASE
  │                           │                          │                    │
  ├─ Click "Book Class" ──→ │                          │                    │
  │                           ├─ Show booking form      │                    │
  │                           │ (with calendar)         │                    │
  │◄─ Select date/time ──────┤                          │                    │
  │                           │                          │                    │
  ├─ Submit booking ─────────→├─ POST /bookings ───────→│                    │
  │  (auth header JWT)         │ (gymId, slotId, date)  ├─ Validate JWT     │
  │                           │                          ├─ Check capacity ─→│
  │                           │                          │ Query Booking  │
  │                           │                          │ Collection     │
  │                           │                          │                    │
  │                           │                    (If OK, create booking)    │
  │                           │                          ├─ Save booking  →│
  │                           │                          ├─ Update gym    │
  │                           │                          │ capacity        │
  │                           │◄─ Return booking ID ────┤                    │
  │◄─ Success notification ──┤                          │                    │
  │                           ├─ Store locally          │                    │
  │                           │ (Context + localStorage)│                    │
```

### 3. Flux Paiement (Stripe)

```
CLIENT BROWSER              FRONTEND                  BACKEND          STRIPE
      │                         │                        │               │
      ├─ Click "Pay" ────────→ │                        │               │
      │                         ├─ Load Stripe form      │               │
      │                         ├─ POST /payment/intent→├─ Create ──→ │
      │                         │                        │  payment      │
      │                         │◄─ client_secret ──────┤  intent      │
      │                         │                        │               │
      ├─ Enter card details ──→├─ Stripe.js ───────────────────────→ │
      │                         │  confirmCardPayment()  │               │
      │                         │◄────────────────────→ Return result  │
      │                         │                        │               │
      │                         ├─ POST /webhook ──────→├─ Verify ──→ │
      │                         │  (stripe event)        │  signature    │
      │                         │                        ├─ Save in DB→ │
      │                         │                        │               │
      │◄─ Confirmation ────────┤◄──────────────────────┤               │
      │  (send email receipt)   │                        │               │
```

### 4. Flux IA - Prédiction Revenu

```
BACKEND API              IA SERVICE (FastAPI)         DATABASE
     │                          │                          │
     ├─ POST /ai/forecast ───→ │                          │
     │  (gymId, period)         ├─ Connect MongoDB ────→ │
     │                          │ Fetch gym data    │
     │                          │ (historical revenue)│
     │                          │                          │
     │                          ├─ Load model (Prophet)   │
     │                          ├─ Process time series    │
     │                          ├─ Run prediction         │
     │                          ├─ Return forecast ──────→│
     │◄─ JSON result ─────────┤                          │
     │  {dates, predictions}   │                          │
     │                          │                          │
  (Send to client via API)                                │
```

---

## Sécurité et Authentification

### 1. Authentification JWT

```
Header: {
  "alg": "HS256",
  "typ": "JWT"
}

Payload: {
  "userId": "507f1f77bcf86cd799439011",
  "email": "client@demo.com",
  "role": "client",
  "iat": 1677000000,
  "exp": 1677900000
}

Signature: HMACSHA256(base64(header) + "." + base64(payload), JWT_SECRET)
```

**Tokens:**
- **Access Token**: Court terme (15 minutes)
- **Refresh Token**: Long terme (30 jours)

### 2. Mots de Passe

```
Algorithme: bcryptjs (bcrypt v2.4.3)
Rounds: 10+ (adaptif)
Hachage: Salted + iterated

Exemple:
Input:    "SecurePassword123!"
Output:   "$2b$10$H3.V.Ek3K.QvQy6FzL8iGuN1pTJ8gNjH8Yy1yfKP9mK.Qz7zCQGe"
```

### 3. OTP (One-Time Password)

```
Méthode: Email-based OTP
Durée: 5 minutes (300,000 ms)
Format: 6 chiffres aléatoires
Transport: Mailtrap (dev) / SMTP (prod)
Tentatives: 3 essais max
```

### 4. Sécurité HTTP

**Headers Helmet:**
```javascript
Content-Security-Policy
Strict-Transport-Security (HSTS)
X-Content-Type-Options
X-Frame-Options
Referrer-Policy: no-referrer
```

**CORS:**
```
Allowed Origins: [http://localhost:5000, flexmatchapp.com]
Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
Credentials: true (cookies, JWT)
```

### 5. Rate Limiting

| Endpoint | Limite | Fenêtre |
|----------|--------|---------|
| General API | 600 req | 15 min |
| Auth (login/register) | 20 req | 15 min |
| IA API | 100 req | 1 min |

### 6. Validation & Sanitisation

```javascript
// Input Validation (express-validator)
router.post('/register',
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  body('phone').optional().isMobilePhone(),
  // ...
);

// MongoDB Injection Prevention (mongo-sanitize)
app.use(mongoSanitize());

// XSS Prevention (helmet + DOMPurify)
app.use(helmet.contentSecurityPolicy());

// URL Encoding Limit
app.use(express.urlencoded({ extended: true, limit: '200kb' }));
```

---

## Déploiement et Infrastructure

### 1. Architecture Déploiement - Développement

```
┌─────────────────────────────────────────────┐
│       DÉVELOPPEMENT LOCAL (1 Machine)       │
├─────────────────────────────────────────────┤
│                                             │
│  Terminal 1: npm run dev                   │
│  → Frontend (Vite) Port 5000                │
│                                             │
│  Terminal 2: npm run dev                   │
│  → Backend (Nodemon) Port 3001              │
│                                             │
│  Terminal 3: python main.py                │
│  → IA Service (FastAPI) Port 8000           │
│                                             │
│  Terminal 4: mongod                        │
│  → MongoDB Port 27017                       │
│                                             │
│  Browser: http://localhost:5000            │
│                                             │
└─────────────────────────────────────────────┘
```

### 2. Architecture Déploiement - Production

```
┌──────────────────────────────────────────────────────┐
│      PRODUCTION (DigitalOcean Cloud)                 │
├──────────────────────────────────────────────────────┤
│                                                      │
│  Droplet 1: Frontend (Ubuntu 22.04)                 │
│  ├─ NGINX (reverse proxy, static)                  │
│  ├─ Node.js runtime                                │
│  ├─ 2GB RAM / 1 vCPU / 50GB SSD                   │
│  └─ Auto-backup enabled                             │
│                                                      │
│  Droplet 2-3: Backend API (Ubuntu 22.04)           │
│  ├─ Node.js v18+                                   │
│  ├─ PM2 (process manager)                          │
│  ├─ 2GB RAM / 1 vCPU / 50GB SSD x2                │
│  ├─ Docker (optional)                              │
│  └─ Monitored via PM2 Plus                         │
│                                                      │
│  Droplet 4: IA Service (Ubuntu 22.04)              │
│  ├─ Python 3.10+                                   │
│  ├─ FastAPI + Uvicorn                              │
│  ├─ 4GB RAM / 2 vCPU / 100GB SSD                  │
│  ├─ Docker container                               │
│  └─ Scheduled model retraining                     │
│                                                      │
│  Managed Database: MongoDB Atlas                    │
│  ├─ Cluster: M5 (5GB storage)                      │
│  ├─ Replication: 3 nodes                           │
│  ├─ Automated backup                               │
│  ├─ Point-in-time recovery                         │
│  └─ Encryption at rest                             │
│                                                      │
│  Managed Storage: DigitalOcean Spaces               │
│  ├─ Images utilisateurs                            │
│  ├─ Données backup                                 │
│  └─ CDN integration                                │
│                                                      │
│  Firewall & Networking:                            │
│  ├─ VPC (virtual private cloud)                   │
│  ├─ VPN entre services                             │
│  ├─ SSL/TLS (Let's Encrypt)                       │
│  ├─ DDoS protection (CloudFlare)                  │
│  └─ WAF rules                                      │
│                                                      │
│  Monitoring & Alerts:                              │
│  ├─ PM2 Plus                                       │
│  ├─ Sentry (error tracking)                        │
│  ├─ Custom metrics                                 │
│  ├─ Email alerts                                   │
│  └─ Uptime monitoring                              │
│                                                      │
└──────────────────────────────────────────────────────┘
```

### 3. Pipeline CI/CD (Optionnel)

```
GitHub Push
    ↓
GitHub Actions triggered
    ├─ Run tests
    ├─ Lint code
    ├─ Build bundle
    ├─ Run security scan
    └─ Deploy to production
         ├─ SSH into droplets
         ├─ Pull latest code
         ├─ Install deps
         ├─ Run migrations
         ├─ Restart services
         └─ Smoke tests

Rollback automated if tests fail
```

### 4. Scripts de Déploiement

**Backend Déploiement:**
```bash
# SSH into server
ssh root@backend-ip

# Update code
cd /app/flexmatch-backend
git pull origin main

# Install/update dependencies
npm ci --production

# Run migrations (if any)
npm run migrate

# Restart PM2
pm2 restart flexmatch-backend

# Verify
curl http://localhost:3001/api/health
```

**IA Service Déploiement:**
```bash
# Docker build & push
docker build -t flexmatch-ai:latest .
docker tag flexmatch-ai:latest registry.example.com/flexmatch-ai:latest
docker push registry.example.com/flexmatch-ai:latest

# Pull & restart on server
ssh root@ai-server-ip
docker pull registry.example.com/flexmatch-ai:latest
docker-compose down
docker-compose up -d
```

### 5. Backup & Disaster Recovery

```
Daily Backup Schedule:
├─ 02:00 UTC: MongoDB backup (Atlas automated)
├─ 03:00 UTC: File storage backup (Spaces)
├─ 04:00 UTC: Database export (S3 compatible)
└─ Full backup stored: 30 jours

Restore Procedure:
├─ RTO (Recovery Time Objective): < 1 heure
├─ RPO (Recovery Point Objective): < 24 heures
└─ Test restore: Monthly

Disaster Recovery Plan:
├─ Database failover: Automatic (Atlas)
├─ App server failover: Manual (DNS switch)
├─ Data center failover: Within 2 hours
└─ Communication protocol: Email + status page
```

---

## Conclusion

FlexMatch utilise une **architecture modulaire et scalable** combinant:

✅ **Frontend moderne** avec React et Tailwind CSS
✅ **Backend robuste** avec Express.js et MongoDB
✅ **Service IA découplé** pour les prédictions ML
✅ **Sécurité en couches** (JWT, CORS, rate limiting, HTTPS)
✅ **Infrastructure cloud** sur DigitalOcean
✅ **Monitoring et alertes** pour production

Cette architecture permet:
- 📈 Scalabilité horizontale (ajout de serveurs)
- 🔄 Haute disponibilité (replication, failover)
- 🚀 Déploiement continu (CI/CD ready)
- 🔐 Sécurité renforcée (multi-layer)
- 📊 Observable (logging, monitoring, tracing)

---

**Document généré:** 2026-05-05
**Version:** 1.0
**Auteur:** Architecture Team FlexMatch
