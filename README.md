# FlexMatch Backend

## Project Overview
FlexMatch is a gym and coach management platform designed to automate administrative tasks, streamline bookings, and improve client engagement.  
This backend provides the core API, database, and integrations for the FlexMatch ecosystem.

---

## Tech Stack
- **Backend Framework**: Node.js + Express.js
- **Database**: MongoDB Atlas
- **Media Storage**: Cloudinary (images/videos), DigitalOcean Spaces (files)
- **Authentication**: JWT (JSON Web Tokens)
- **API Documentation**: Swagger
- **Hosting**: VPS (OVH/Hetzner)
- **CI/CD**: GitHub Actions

---

## Features
- User authentication (signup, login, password recovery)
- Gym and coach profile management
- Service CRUD (create, edit, activate/deactivate, delete)
- Calendar & availability management
- Booking system with filters and history
- Payment tracking and financial dashboard
- Notification system (push, email, in-app)
- Map-based gym discovery
- Admin supervision

---

## Project Structure
flexmatch-backend/
│── src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── utils/
│── tests/
│── .github/workflows/ci.yml
│── README.md
│── package.json
│── .gitignore



---

## Setup Instructions

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/flexmatch-backend.git
   cd flexmatch-backend

