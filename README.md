# TraceBench — Smart Laboratory Equipment Maintenance Platform

TraceBench is a MERN-stack laboratory equipment management and maintenance platform designed to streamline equipment tracking, issue reporting, technician assignment, repair documentation, and repair verification.

## Problem Statement

Laboratories depend on equipment that requires regular maintenance. When equipment problems are reported without a structured workflow, tracking responsibilities, repair progress, and maintenance history becomes difficult.

TraceBench provides a centralized platform to manage this process with clear roles and documented repair handoffs.

## Key Features

- **Dashboard:** View equipment statistics, open issues, completed repairs, and recent activity.
- **Equipment Management:** Add, view, update, and delete laboratory equipment.
- **Issue Reporting:** Report equipment problems and assign priority levels.
- **Technician Assignment:** Assign maintenance issues to technicians.
- **Repair Passports:** Document diagnosis, repair actions, and replacement parts.
- **Repair Verification:** Allow authorized users to verify completed repair documentation.
- **Role-Based Access:** Separate access for administrators, technicians, and laboratory staff.
- **Maintenance Tracking:** Track issue status and equipment availability.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| API Communication | Axios |
| Development | Git, GitHub, VS Code |

## Application Architecture

```text
TraceBench/
│
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── api.js
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── .gitignore
└── README.md
```

## Main Workflow

1. Administrator registers laboratory equipment.
2. An equipment issue is reported with its priority.
3. Administrator assigns the issue to a technician.
4. Technician records diagnosis and repair activities.
5. Authorized administrator verifies the repair documentation.
6. The issue is resolved and equipment status is updated.

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB connection
- Git

### 1. Clone the repository

```bash
git clone https://github.com/DhanaSri024/TraceBench.git
cd TraceBench
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Use your own private credentials. Never commit your `.env` file.

Start the backend:

```bash
npm run dev
```

### 3. Configure the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the local frontend URL displayed by Vite, normally:

`http://localhost:5173`

The frontend API configuration currently uses:

`http://localhost:5000/api`

Make sure the backend is running before using the application.

## Screenshots

Application screenshots will be added here.

## AI-Assisted Development Experience

AI tools were used as development assistance during selected implementation and debugging activities. Generated suggestions were reviewed, tested, and validated against the application's actual behavior.

### Code0 Development Activities

Add 3–5 genuine activities completed using the Code0 VS Code extension.

For each activity, document:

- **Task:** What you worked on.
- **How Code0 helped:** What assistance it provided.
- **Independent verification:** What you personally checked or tested.
- **Outcome:** What changed in the application.

Do not list activities until you have actually performed and verified them.

## Future Improvements

- Automated preventive maintenance reminders.
- Equipment maintenance history reports.
- Advanced analytics and visualizations.
- Email notifications for assigned maintenance issues.

## Author

**Dhana Sri Surya Bhargavi**

GitHub: [DhanaSri024](https://github.com/DhanaSri024)

## Repository

[TraceBench on GitHub](https://github.com/DhanaSri024/TraceBench)
