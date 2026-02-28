# FlexMatch Backend

## Project Overview
FlexMatch is an AI-powered gym management platform connecting gym owners and fitness enthusiasts across Tunisia. This backend provides the core API, database, and AI integrations for the FlexMatch ecosystem.

---

## Tech Stack
- **Backend Framework**: Node.js + Express.js
- **Database**: MongoDB (local dev) / MongoDB Atlas (production)
- **Authentication**: JWT (JSON Web Tokens) + OTP via Email
- **Email Service**: Mailtrap (dev) / Production SMTP
- **Hosting**: DigitalOcean
- **Payment**: Stripe / PayPal

---

## Features
- User authentication (register, OTP verification, login, password reset)
- Role-based access control (Client, Gym Owner, Admin)
- Gym profile management with geolocation
- Services & capacity management
- Booking system with filters and history
- AI-powered revenue forecasting and capacity estimation
- Payment tracking in DT (Tunisian Dinars)
- Notification system
- Map-based gym discovery
- Admin backoffice

---

## Project Structure
```
flexmatch-backend/
├── src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   └── config/
├── .env
├── .gitignore
├── package.json
└── README.md
```

---

## Setup Instructions

1. Clone the repository:
```bash
git clone https://github.com/AugustEmna/FlexMatch.git
cd FlexMatch/flexmatch-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in the root of `flexmatch-backend/` with these variables:
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/flexmatch
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=30d
OTP_EXPIRES_IN=300000
CLIENT_URL=http://localhost:3000
MAILTRAP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your_mailtrap_user
MAILTRAP_PASS=your_mailtrap_pass
MAILTRAP_FROM=noreply@flexmatch.tn
```

4. Run in development mode:
```bash
npm run dev
```

5. API health check:
```
GET http://localhost:5000/api/health
```

---

## API Routes

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register with email |
| POST | /api/auth/verify-otp | Verify OTP code |
| POST | /api/auth/resend-otp | Resend OTP |
| POST | /api/auth/select-role | Select CLIENT or GYM_OWNER |
| POST | /api/auth/setup-profile | Complete profile setup |
| POST | /api/auth/login | Login |
| POST | /api/auth/forgot-password | Request password reset OTP |
| POST | /api/auth/reset-password | Reset password with OTP |
| POST | /api/auth/logout | Logout |

---

## Environment
- Node.js v24+
- MongoDB 7+
- npm 10+
