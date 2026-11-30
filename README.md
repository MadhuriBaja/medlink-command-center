# 🤖 MedLink — Smart Hospital Logistics Digital Twin

**MedLink** is a smart hospital logistics project that explores how robotics, digital twins, and web technologies can improve medicine transportation within hospitals.

The goal is to make it easier to manage medicine requests from different hospital departments and explore how robots can assist in transporting medicines from the pharmacy to locations such as the ICU, emergency ward, and general wards.

The project integrates a web-based hospital command center with the **Cyberwave platform** to explore robot control and digital twin technology.

## 🌐 Live Demo

- **Website:** https://medlink-command-center.vercel.app/
- **GitHub Repository:** https://github.com/MadhuriBaja/medlink-command-center

## 💡 Problem Statement

Hospitals frequently need to transport medicines and medical supplies between departments. Managing these requests manually can take time and increase the workload on hospital staff.

MedLink explores a technology-driven approach where medicine requests can be managed through a central dashboard, while robotic systems can assist with internal transportation.

## ✨ Key Features

### 1. Hospital Command Center
- Central dashboard for managing hospital logistics.
- Overview of medicine requests and robot fleet information.
- Dedicated sections for hospital operations.

### 2. Medicine Request Management
- Create and monitor medicine transportation requests.
- Categorize requests by priority:
  - Critical
  - High
  - Routine
- Organize requests based on their destination departments.

### 3. Robot Fleet Monitoring
- Dedicated interface for robot fleet information.
- Explore robot status and movement-related information.
- Connect the hospital logistics workflow with robot-control capabilities.

### 4. Hospital Map
- Hospital layout designed around departments and transportation routes.
- Explore how robots could move between different hospital locations.

### 5. Safety Controls and Mission History
- Safety controls interface for hospital logistics operations.
- Mission history section to organize transportation activity.

## 🔗 Cyberwave Integration

A key part of MedLink is its integration with **Cyberwave**, which provides the digital twin and robotics environment.

The integration work includes:

- Installed and integrated the Cyberwave Python SDK.
- Created a Python FastAPI backend to communicate with Cyberwave.
- Connected the backend with the Cyberwave environment and robot twin.
- Explored robot position and movement commands through the SDK.
- Created a robot-control workflow inside Cyberwave using nodes such as Manual, Twin, Get Pose, and Send Controller Command.
- Started building the hospital environment inside Cyberwave.

This integration establishes the foundation for connecting hospital logistics requests with robotic operations.

## 🏗️ Project Architecture

```text
        Hospital Command Center
             (Next.js)
                 |
                 |
          FastAPI Backend
              (Python)
                 |
                 |
          Cyberwave SDK
                 |
                 |
        Cyberwave Platform
                 |
                 |
        Digital Twin / Robot
```

The frontend provides the hospital logistics interface, while the FastAPI backend handles communication with Cyberwave through its Python SDK.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React | User interface |
| TypeScript | Frontend development |
| Python | Backend development |
| FastAPI | Backend API |
| Cyberwave Python SDK | Digital twin and robot integration |
| Cyberwave Platform | Robotics and digital twin environment |
| Vercel | Frontend deployment |
| Render | Backend deployment |

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- Python 3.12+
- Git
- Cyberwave account and API access

### 1. Clone the Repository

```bash
git clone https://github.com/MadhuriBaja/medlink-command-center.git
cd medlink-command-center
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Start the Frontend

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 4. Set Up the Backend

Navigate to the backend directory:

```bash
cd cyberwave_backend
```

Create and activate a virtual environment, then install the backend dependencies using the project's dependency configuration.

Configure the required Cyberwave credentials and backend settings in your local environment. Do not commit API keys or secrets to GitHub.

Start the FastAPI server using the project's configured startup command.

## 🎯 Future Scope

- Complete and verify robot movement inside the Cyberwave environment.
- Build a more detailed hospital digital twin with connected departments.
- Implement medicine dispatch workflows connected to robot operations.
- Enable navigation between pharmacy, ICU, emergency, and other departments.
- Add real-time robot position and mission-status monitoring.
- Explore automated medicine delivery workflows.

## 🌟 Project Vision

MedLink aims to explore how **Physical AI and digital twin technology** can contribute to smarter hospital operations.

By connecting a hospital logistics dashboard with Cyberwave's robotics environment, the project takes a step toward exploring how robots could support everyday hospital activities and reduce manual transportation work.

---

**Built with curiosity, experimentation, and a vision for smarter healthcare logistics.** 💙

