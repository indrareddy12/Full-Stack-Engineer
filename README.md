# VoxAgent AI - Outbound Voice Agent & Analytics Dashboard

VoxAgent AI is a full-stack dashboard for configuring AI voice bots, initiating outbound telephony calls, generating transcripts, analyzing conversations with AI, and dispatching summary emails.

This project uses:
*   **Frontend**: React.js (built with Vite) and a custom glassmorphic Vanilla
CSS styling system.
*   **Backend**: Node.js and Express.js using MVC architecture.
*   **Database**: PostgreSQL driver with automatic in-memory simulation fallback (runs immediately without setup!).
*   **Integrations**: Twilio (Voice), SendGrid (SMTP alerts), and OpenAI (AI transcript summary & sentiment).

----

## Workspace Layout

```text
Full-Stack-Engineer/
├── backend/             # Express.js Server
│   ├── src/
│   │   ├── config/      # Environment configuration
│   │   ├── controllers/ # Route handlers
│   │   ├── db/          # PostgreSQL database driver & schema
│   │   ├── middlewares/ # Error handling
│   │   ├── routes/      # API routing
│   │   ├── services/    # Twilio, OpenAI, & SendGrid services
│   │   └── server.js    # Entry point
│   └── package.json
├── frontend/            # React.js SPA (Vite)
│   ├── src/
│   │   ├── components/  # Dashboard views (KPIs, Call Simulator, History)
│   │   ├── context/     # React state context
│   │   ├── styles/      # Vanilla CSS variables & layout
│   │   └── App.jsx      # App root
│   ├── package.json
│   └── vite.config.js
├── node-portable/       # Local portable Node.js runtime (no installer required!)
└── interview_guide.md   # System Design & Interview Preparation Guide
```

---

## Quick Start (How to Run Locally)

Since Node.js is pre-configured in the `node-portable/` directory, you can start the application instantly with the commands below.

### 1. Launch the Backend Server
Open a terminal in the project root and execute:
```powershell
# Prepend local node path and run backend in dev mode
$env:PATH = "$(pwd)\node-portable;" + $env:PATH
cd backend
npm run dev
```
The server will boot and run on: **`http://localhost:5000`**.
*(Note: If PostgreSQL is not running locally, it automatically falls back to an in-memory database simulation and prints a warning. You don't need to configure PostgreSQL to run this demo!)*

### 2. Launch the React Frontend
Open another terminal in the project root and execute:
```powershell
# Prepend local node path and run Vite dev server
$env:PATH = "$(pwd)\node-portable;" + $env:PATH
cd frontend
npm run dev
```
The dashboard UI will boot and be accessible at: **`http://localhost:3000`**.

---

## Key Features to Demo in an Interview

1.  **AI Configurator**: Fill out the form in the sidebar to deploy a new AI Agent with custom system prompts and welcome scripts.
2.  **Live Outbound Caller**: Enter a customer name and number in the console, check the *"Simulate Negative"* option if you want to test customer complaints, and click **Initiate Call**.
3.  **Real-Time Simulation**: Watch the live dashboard dialog bubbles stream text in real-time, coupled with a glowing audio waveform graphic.
4.  **Automatic Analysis & Logs**: Once a call concludes, it instantly saves to the database logs. Clicking a row opens a sliding details modal showing the full transcript, AI summary, sentiment rating, and SendGrid delivery notifications.
5.  **Robust Backend Architecture**: Show the interviewer the `backend/src/db/index.js` file to demonstrate how you write resilient architectures that fall back to in-memory datasets if databases are offline.
