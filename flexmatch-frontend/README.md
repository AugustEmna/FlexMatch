# FlexMatch Frontend

## Project Overview
FlexMatch is an AI-powered gym management platform connecting gym owners and fitness enthusiasts across Tunisia. This frontend provides the user interface for Clients, Gym Owners, and Admins.

---

## Tech Stack
- **Framework**: React.js (Create React App)
- **Styling**: Tailwind CSS v3
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Maps**: Google Maps API
- **Animations**: Framer Motion
- **Theme**: Dark/Light mode support

---

## Features
- Landing page with gym photo backgrounds
- Authentication (Register, OTP, Role Selection, Profile Setup)
- Client portal (Search gyms, Book classes, AI recommendations, Chat)
- Gym Owner portal (Dashboard, Services, Capacity, AI insights, Reports)
- Admin portal (Gyms, Clients, Revenue, Notifications)
- Dark/Light mode toggle on all pages
- AI-powered features marked with ✦
- All prices in DT (Tunisian Dinars)

---

## Project Structure
```
flexmatch-frontend/
├── src/
│   ├── assets/
│   │   └── images/        # Background photos + logo
│   ├── components/        # Reusable components
│   ├── context/
│   │   └── ThemeContext.jsx
│   ├── pages/
│   │   ├── Landing/
│   │   ├── Auth/
│   │   ├── GymOwner/
│   │   ├── Client/
│   │   └── Admin/
│   ├── App.js
│   └── index.css
├── tailwind.config.js
├── package.json
└── README.md
```

---

## Setup Instructions

1. Clone the repository:
```bash
git clone https://github.com/AugustEmna/FlexMatch.git
cd FlexMatch/flexmatch-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Add background images to `src/assets/images/`:
- `logo.png` — FlexMatch logo (transparent PNG)
- `hero-gym.jpg` — Hero section background
- `features-gym.jpg` — Features section background
- `auth-gym.jpg` — Auth pages background

4. Run in development mode:
```bash
npm start
```

5. Open in browser:
```
http://localhost:3000
```

---

## Pages & Routes

| Route | Page | Access |
|-------|------|--------|
| / | Landing Page | Public |
| /register | Register | Public |
| /login | Login | Public |
| /otp | OTP Verification | Public |
| /role-selection | Role Selection | Public |
| /profile-setup | Profile Setup | Public |
| /client/dashboard | Client Dashboard | Client |
| /client/search | Search Gyms | Client |
| /client/gym/:id | Gym Detail | Client |
| /client/booking/:id | Book Class | Client |
| /gym-owner/dashboard | Gym Owner Dashboard | Gym Owner |
| /gym-owner/services | Services Management | Gym Owner |
| /gym-owner/location | Gym Location | Gym Owner |
| /gym-owner/reports | AI Reports | Gym Owner |
| /admin | Admin Login | Admin |
| /admin/dashboard | Admin Dashboard | Admin |
| /admin/gyms | Manage Gyms | Admin |
| /admin/clients | Manage Clients | Admin |

---

## Color Palette

| Token | Dark Mode | Light Mode |
|-------|-----------|------------|
| Background | `#0A0A0A` + gym photo | `#F0F2F5` + gym photo |
| Cards | `#1A1A1A` | `#FFFFFF` |
| Accent | `#E3000F` | `#E3000F` |
| Text | `#FFFFFF` | `#111111` |

---

## Environment
- Node.js v18+
- npm 9+
