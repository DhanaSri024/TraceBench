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
├── screenshots/
│   ├── dashboard.png
│   ├── equipment.png
│   ├── issues.png
│   ├── login.png
│   └── repair-passports.png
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

Open a second terminal from the project root:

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

## Application Screenshots

### 1. Dashboard

![TraceBench Dashboard](screenshots/dashboard.png)

### 2. Equipment Management

![Equipment Management](screenshots/equipment.png)

### 3. Issue Management

![Issue Management](screenshots/issues.png)

### 4. Repair Passports

![Repair Passports](screenshots/repair-passports.png)

### 5. Login

![TraceBench Login](screenshots/login.png)

## AI-Assisted Development Experience

AI tools were used as development assistance during selected implementation, debugging, and code-review activities. I directed the reviews, examined the suggestions, and used the findings to better understand the application's architecture and identify areas for improvement.

### CodeZero Development Activities

CodeZero was used through the VS Code extension to perform the following repository reviews. These activities were review and analysis tasks; CodeZero was not instructed to modify application files.

| Activity | Task and how CodeZero helped | Review and outcome |
|---|---|---|
| 1. Repository Architecture Review | Asked CodeZero to examine the project structure, frontend, backend, database models, routes, controllers, and application workflow. | Reviewed the architecture overview and used it to understand how the React frontend communicates with the Express API and MongoDB database. |
| 2. Authentication and Security Review | Asked CodeZero to inspect authentication, password hashing, JWT handling, protected routes, role permissions, and security practices. | Examined the security review findings and identified areas requiring further attention, including input validation, authentication protection, and token-handling practices. |
| 3. Issue Assignment and Repair Workflow Review | Asked CodeZero to trace the complete workflow from issue reporting and technician assignment to repair passport creation, verification, and issue resolution. | Compared the workflow review with the application's implemented process and identified possible improvements in state transitions, verification rules, and consistency of database updates. |
| 4. API Validation and Error-Handling Review | Asked CodeZero to inspect API routes and controllers for request validation, invalid IDs, duplicate records, database errors, and error-handling practices. | Reviewed the suggested findings and identified areas for further improvement in input validation, consistent API responses, and centralized error handling. |

**My learning:** These reviews helped me understand the importance of checking both successful application workflows and possible failure cases. I used the findings as guidance for further testing and future improvements rather than treating every AI suggestion as a confirmed defect.

## Future Improvements

- Automated preventive maintenance reminders.
- Equipment maintenance history reports.
- Advanced analytics and visualizations.
- Email notifications for assigned maintenance issues.
- Stronger API validation and centralized error handling.

## Author

**Dhana Sri Surya Bhargavi**

GitHub: [DhanaSri024](https://github.com/DhanaSri024)

## Repository

[TraceBench on GitHub](https://github.com/DhanaSri024/TraceBench)
