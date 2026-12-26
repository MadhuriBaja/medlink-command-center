# MedLink — Smart Hospital Logistics Digital Twin

> AI-assisted hospital logistics and medicine delivery coordination using MongoDB Atlas and the Cyberwave digital-twin platform.

MedLink is a hospital logistics command center designed to help hospital teams manage medicine requests, prioritize deliveries, and coordinate a simulated robot fleet through a digital-twin environment.

The application combines a web-based hospital dashboard, a persistent MongoDB database, a FastAPI backend, and the Cyberwave SDK.

It also includes a local 3D hospital visualization to demonstrate the medicine delivery workflow and rover assignments.

---

## 🚀 Live Demo

**Production Application:**

https://medlink-command-center.vercel.app/

---

## 📌 Problem

Hospitals handle multiple medicine and medical-supply requests across different wards.

Managing these requests manually can make it difficult to:

- Track incoming medicine requests.
- Identify critical and emergency deliveries.
- Prioritize requests based on urgency.
- Monitor delivery status.
- Coordinate medicine transportation between the pharmacy and patient wards.

MedLink aims to simplify hospital logistics by providing a centralized command center for managing and monitoring medicine delivery requests.

---

## 💡 Solution

MedLink provides a hospital logistics dashboard that combines:

- **Next.js** for the web application.
- **FastAPI** for backend APIs.
- **MongoDB Atlas** for persistent medicine request storage.
- **Cyberwave SDK** for digital-twin integration and command publishing.
- **Three.js and React Three Fiber** for local 3D hospital visualization.
- **Vercel** for frontend deployment.
- **Render** for backend deployment.

The system uses a priority-based dispatch workflow that selects Critical requests before High and Routine requests.

The application also records local mission information and distinguishes between command acknowledgement and verified robot execution.

---

## ✨ Features

### 1. Hospital Command Center

The dashboard provides an overview of hospital logistics operations.

It displays:

- Total medicine requests.
- Active delivery requests.
- Completed deliveries.
- Local rover models.
- Hospital delivery visualization.

### 2. Medicine Request Management

Hospital teams can manage medicine requests containing:

- Request ID
- Patient
- Destination ward
- Medicine name
- Priority
- Delivery status

Each request is stored in MongoDB Atlas.

### 3. Priority-Based Dispatch

MedLink uses rule-based decision support to select the next medicine request.

The dispatch priority is:

1. Critical
2. High
3. Routine

When a dispatch is initiated, the system selects the highest-priority request that is currently queued.

### 4. Cyberwave Digital-Twin Integration

The FastAPI backend integrates with the Cyberwave SDK.

The integration includes:

- Cyberwave SDK connection.
- Playground runtime integration.
- Digital-twin access.
- Navigation and locomotion capability inspection.
- Robot command publishing.
- Command response handling.

The current integration uses the Cyberwave Playground runtime.

**Important:** A successful command acknowledgement does not establish that a physical robot has moved. Physical robot execution has not been verified. The local rover animations are visual simulations.

### 5. 3D Hospital Visualization

The application includes a local 3D hospital environment.

The visualization demonstrates:

- Hospital pharmacy.
- Patient wards.
- Local rover models.
- Medicine delivery routes and movement animations.

The local 3D visualization is used to demonstrate the hospital logistics workflow. It is separate from physical robot execution.

### 6. Mission History

The dashboard records local mission information, including:

- Mission ID.
- Associated medicine request.
- Assigned local rover.
- Destination ward.
- Start time.
- Mission status.
- Execution verification status.

Missions with unverified movement are identified accordingly.

### 7. Safety and Integration Status

MedLink distinguishes between:

- Command submission.
- Command acknowledgement.
- Verified execution.
- Delivery completion.

This prevents a successful API response or local animation from being presented as proof of an actual medicine delivery.

### 8. Persistent MongoDB Storage

MongoDB Atlas stores medicine requests so that records remain available across application sessions.

The backend supports medicine request operations, including:

- Creating requests.
- Retrieving requests.
- Updating request details and status.
- Deleting requests.

---

## 🏗️ Architecture

MedLink uses a separate frontend and backend architecture.

```text
                    ┌─────────────────────────┐
                    │          USER           │
                    │     Hospital Admin      │
                    └────────────┬────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │       Next.js App       │
                    │    Hospital Dashboard   │
                    └────────────┬────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │       FastAPI           │
                    │      Backend API        │
                    └───────────┬─────────────┘
                                │
                 ┌──────────────┴──────────────┐
                 │                             │
                 ▼                             ▼
       ┌────────────────────┐       ┌────────────────────┐
       │    MongoDB Atlas   │       │   Cyberwave SDK    │
       │                    │       │                    │
       │ Medicine Requests  │       │ Digital Twin       │
       │ Persistent Storage │       │ Playground Runtime │
       └────────────────────┘       │ Command Publishing │
                                    └────────────────────┘

                    ┌─────────────────────────┐
                    │    Local 3D Hospital    │
                    │   Three.js / R3F        │
                    │   Rover Visualization   │
                    └─────────────────────────┘
```

The Next.js frontend communicates with the FastAPI backend.

The backend handles database operations through MongoDB Atlas and communicates with the Cyberwave SDK for digital-twin integration.

The local 3D hospital visualization provides a visual representation of the delivery workflow.

---

## 🗄️ MongoDB Atlas Database

MongoDB Atlas is used as the persistent database for MedLink.

The database is named:

`medlink`

### Database Collection

#### `medicine_requests`

This collection stores medicine delivery requests.

Important fields include:

| Field | Description |
|---|---|
| `id` | Unique medicine request ID |
| `patient` | Patient identifier |
| `ward` | Destination ward |
| `medicine` | Medicine or medical supply name |
| `priority` | Critical, High, or Routine |
| `status` | Queued, Delivering, or Delivered |
| `created_at` | Request creation timestamp |
| `updated_at` | Last update timestamp |

### Example Document

```json
{
  "id": "MED-2041",
  "patient": "Patient 01",
  "ward": "Ward A",
  "medicine": "Antibiotic Kit",
  "priority": "Routine",
  "status": "Queued",
  "created_at": "2026-12-03T11:35:18",
  "updated_at": "2026-12-03T11:35:18"
}
```

### Database Persistence

Unlike temporary browser-only state, medicine request records are stored in MongoDB Atlas.

This allows the application to retrieve existing requests after refreshing the dashboard or restarting the frontend.

---

## 🔄 How the MongoDB Workflow Works

When a medicine request is created or updated:

```text
1. Hospital team manages a medicine request
                    ↓
2. Next.js sends an API request
                    ↓
3. FastAPI receives the request
                    ↓
4. Backend validates and processes the data
                    ↓
5. MongoDB Atlas stores or updates the record
                    ↓
6. Backend returns the response
                    ↓
7. Dashboard displays the updated request
```

The application uses persistent database records rather than relying only on frontend state.

---

## 🤖 Cyberwave Integration

Cyberwave is integrated into MedLink through its Python SDK.

The backend connects to the configured Cyberwave environment and accesses the digital twin.

### Integration Components

- Cyberwave Python SDK
- Playground runtime
- Digital-twin connection
- Navigation capability
- Locomotion capability
- Robot command publishing

### Command Workflow

```text
Hospital Dashboard
        │
        ▼
FastAPI Backend
        │
        ▼
Cyberwave SDK
        │
        ▼
Cyberwave Playground
        │
        ▼
Digital Twin Command Submission
        │
        ▼
Command Acknowledgement
```

The application sends supported movement commands through the backend and processes the returned command response.

### Execution Verification

MedLink treats command acknowledgement and physical execution as separate states.

A command being accepted by Cyberwave does not necessarily mean that a physical robot has completed the movement.

The current implementation does not verify physical delivery or live robot movement.

The local 3D rover animation is a visualization of the workflow, not proof of real-world robot execution.

---

## 🔌 Backend API Routes

The FastAPI backend exposes endpoints for database operations, health checks, and robot integration.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/database/health` | GET | Checks MongoDB connection health |
| `/api/requests` | GET | Retrieves medicine requests |
| `/api/requests` | POST | Creates a medicine request |
| `/api/requests/{id}` | PUT | Updates a medicine request |
| `/api/requests/{id}` | DELETE | Deletes a medicine request |
| `/api/robot/command` | POST | Submits a robot command |
| `/api/robot/state` | GET | Retrieves available robot state information |

### Database Health Check

The database connection can be checked through:

```text
GET /api/database/health
```

A successful response confirms that the backend is connected to MongoDB Atlas.

### Medicine Requests

The `/api/requests` endpoints provide the CRUD operations used by the hospital dashboard.

### Robot Commands

The `/api/robot/command` endpoint handles supported commands and communicates with the Cyberwave integration.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend application |
| React | User interface |
| TypeScript | Frontend development |
| CSS | Dashboard styling |
| FastAPI | Python backend |
| Python | Backend development |
| MongoDB Atlas | Persistent database |
| PyMongo | MongoDB integration |
| Cyberwave SDK | Digital-twin integration |
| Three.js | 3D visualization |
| React Three Fiber | 3D rendering in React |
| Drei | 3D scene helpers |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| GitHub | Source code and version control |

---

## 📂 Project Structure

```text
medlink-command-center/
│
├── cyberwave_backend/
│   └── main.py
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   └── ...
│   │
│   └── components/
│       └── HospitalScene.tsx
│
├── public/
│
├── requirements.txt
├── render.yaml
├── package.json
├── package-lock.json
├── tsconfig.json
├── .env.local
└── README.md
```

---

## 💻 Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Python 3.12
- Git
- Visual Studio Code (recommended)

### Clone the Repository

```bash
git clone https://github.com/MadhuriBaja/medlink-command-center.git
```

Move into the project directory:

```bash
cd medlink-command-center
```

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Set Up the Python Environment

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the following configuration:

```env
CYBERWAVE_API_KEY=your_cyberwave_api_key
MONGODB_URI=your_mongodb_atlas_connection_string
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Replace the example values with your own credentials.

**Security note:** Never commit `.env.local`, MongoDB credentials, or Cyberwave API keys to GitHub.

### 4. Start the Backend

Activate the Python virtual environment and run:

```bash
uvicorn cyberwave_backend.main:app --reload --host 127.0.0.1 --port 8000
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

### 5. Start the Frontend

Open another terminal in the project directory:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

The frontend communicates with the locally running FastAPI backend.

---

## 🚀 Deployment

MedLink uses separate hosting services for its frontend and backend.

### Frontend — Vercel

Production URL:

https://medlink-command-center.vercel.app/

Vercel hosts the Next.js application.

Required environment variable:

```env
NEXT_PUBLIC_API_URL=https://medlink-cyberwave-backend.onrender.com
```

### Backend — Render

Backend URL:

https://medlink-cyberwave-backend.onrender.com

Render hosts the FastAPI application.

Required environment variables:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
CYBERWAVE_API_KEY=your_cyberwave_api_key
```

The backend uses Python 3.12.2 for deployment compatibility.

### Database — MongoDB Atlas

MongoDB Atlas hosts the `medlink` database and its `medicine_requests` collection.

The deployed FastAPI backend connects to Atlas using the configured MongoDB connection string.

---

## 🔐 Security and Reliability

MedLink uses environment variables for sensitive configuration.

- MongoDB credentials are kept in backend environment variables.
- Cyberwave API keys are kept on the backend.
- The frontend communicates with the backend through API endpoints.
- Database connection health can be checked independently.
- Delivery status is not treated as proof of physical delivery.
- Local 3D animations are clearly distinguished from real robot execution.

Secret keys and connection strings should never be committed to the repository.

---

## 📚 What I Learned

Building MedLink helped me understand:

- Building a full-stack application using Next.js and FastAPI.
- Connecting a frontend to a Python backend.
- Designing and implementing MongoDB CRUD operations.
- Connecting an application to MongoDB Atlas.
- Managing persistent data across frontend and backend deployments.
- Using environment variables for deployment configuration.
- Integrating the Cyberwave Python SDK.
- Working with digital twins and Playground runtimes.
- Understanding robot navigation and locomotion interfaces.
- Building 3D visualizations using Three.js and React Three Fiber.
- Implementing priority-based decision support.
- Distinguishing command acknowledgement from verified execution.
- Deploying frontend and backend services separately.

---

## 🔮 Future Improvements

Possible future improvements include:

- Live robot telemetry integration.
- Verified robot movement and delivery tracking.
- Real-time synchronization of robot state.
- Integration with physical hospital delivery robots.
- Advanced AI-based medicine dispatch optimization.
- Hospital route planning and obstacle avoidance.
- User authentication and role-based access control.
- Real-time notifications for critical medicine requests.
- Detailed delivery analytics and reporting.
- Integration with hospital inventory management systems.

---

## 🔗 Links

### Live Application

https://medlink-command-center.vercel.app/

### GitHub Repository

https://github.com/MadhuriBaja/medlink-command-center

### Backend API

https://medlink-cyberwave-backend.onrender.com

### Database Health Check

https://medlink-cyberwave-backend.onrender.com/api/database/health

### MongoDB Demo

https://youtu.be/7GiD8SC0a-U?si=l39UgwH8yBqivUAr

---

## 👩‍💻 Author

**Madhuri Baja**

B.Tech CSE Student

GitHub:

https://github.com/MadhuriBaja

---

## ⭐ Project

MedLink demonstrates how hospital logistics workflows can be connected with persistent database storage, backend APIs, digital-twin integration, and 3D visualization.

If you find this project interesting, feel free to explore the repository and try the live application.
