# 🎙️ VoxAgent AI - Enterprise AI Voice Agent & Telephony Dashboard

VoxAgent AI is a full-stack, enterprise-grade dashboard designed to configure AI-driven voice bots, trigger outbound VoIP campaigns via Twilio, process real-time conversations, generate structured post-call AI summaries and sentiment ratings using OpenAI, and dispatch transactional email reports via SendGrid.

---

## 🌟 Key Features

- **🤖 AI Voice Agent Management:** Configure agent prompts, system instructions, and neural voices (Amazon Polly / Twilio Voice).
- **📞 Outbound VoIP Telephony:** Trigger real-time phone calls via Twilio REST API with interactive simulation fallbacks.
- **🧠 Automated Post-Call AI Pipeline:** Transcribe conversations, extract 2-sentence executive summaries, and rate sentiment (Positive, Neutral, Negative) using GPT.
- **📬 Transactional Email Alerts:** Dispatch formatted HTML summary reports to supervisors upon call completion using SendGrid.
- **🛡️ Fault-Tolerant Database Driver:** Built-in connection pool wrapper with an in-memory fallback layer. If PostgreSQL is offline, the app seamlessly runs using an in-memory SQL simulator with zero server crashes.
- **🎨 Glassmorphic Dashboard UI:** Responsive, high-performance React dashboard with real-time KPI metrics, interactive call simulators, and a sliding detail drawer modal.

---

## 🏗️ Architecture & Data Flow

```mermaid
sequenceDiagram
    participant UI as React Frontend
    participant Server as Express Backend
    participant DB as PostgreSQL / Mock DB
    participant Twilio as Twilio Voice API
    participant AI as OpenAI API
    participant SG as SendGrid Email

    UI->>Server: 1. POST /api/calls/trigger (Agent ID, Customer Name, Phone)
    Server->>DB: 2. Query Agent System Prompt & Voice ID
    Server->>Twilio: 3. Initiate Outbound Call (TwiML Webhook)
    Server->>UI: 4. Immediate HTTP 200 Response (Ringing / In-Progress State)
    Twilio-->>Server: 5. Call Completed Event + Audio Stream Transcript
    Server->>AI: 6. Run Post-Call Sentiment & Executive Summary
    AI-->>Server: 7. Return Structured JSON Analysis
    Server->>DB: 8. Update Call Log Record in PostgreSQL
    Server->>SG: 9. Dispatch Asynchronous HTML Email Report
    Server-->>UI: 10. Real-time Log Update & Drawer Detail Drawer
```

---

## 🛠️ Tech Stack

### **Frontend**
- **React.js (v18)** - Component-driven UI architecture.
- **Vite** - Lightning-fast frontend build tooling and hot-reloading.
- **Vanilla CSS3** - Custom glassmorphic styling system using CSS custom properties and keyframe animations.
- **React Context API** - Centralized state management across agents, call feeds, and KPI metrics.

### **Backend**
- **Node.js** - Asynchronous event-driven JavaScript runtime.
- **Express.js** - Lightweight REST API framework with modular MVC architecture and centralized error handling.
- **`pg` (node-postgres)** - Connection pooling (`pg.Pool`) and raw SQL query execution.

### **Integrations & Cloud**
- **Twilio Voice API** - Outbound VoIP call orchestration and TwiML webhook processing.
- **OpenAI API (GPT)** - Post-call transcript summarization and sentiment analysis.
- **SendGrid SMTP API** - Transactional email notifications.
- **Localtunnel / Ngrok** - Secure public HTTPS tunnel for local webhook delivery.

---

## 🗄️ Database Schema (PostgreSQL)

```sql
-- Voice Agents Configuration Table
CREATE TABLE IF NOT EXISTS agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    voice_id VARCHAR(50) NOT NULL,
    system_prompt TEXT NOT NULL,
    welcome_message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Call Logs & Analytics Table
CREATE TABLE IF NOT EXISTS calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'initiated',
    duration INTEGER DEFAULT 0,
    transcript TEXT,
    summary TEXT,
    sentiment VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_agent
        FOREIGN KEY (agent_id) 
        REFERENCES agents(id) 
        ON DELETE CASCADE
);
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check & database fallback status |
| `GET` | `/api/agents` | Fetch all configured AI voice agents |
| `POST` | `/api/agents` | Create a new AI agent configuration |
| `DELETE` | `/api/agents/:id` | Remove an AI agent and cascade delete call history |
| `GET` | `/api/calls` | Fetch all call logs with joined agent metadata |
| `POST` | `/api/calls/trigger` | Trigger an outbound call (or run background simulation) |
| `GET` | `/api/analytics` | Fetch aggregated KPI metrics (total duration, sentiment ratios) |

---

## 🚀 Quickstart Guide

### Prerequisites
- **Node.js** (v18+)
- **NPM** (v9+)
- *(Optional)* PostgreSQL instance

### 1. Clone the Repository
```bash
git clone https://github.com/indrareddy12/Full-Stack-Engineer.git
cd Full-Stack-Engineer
```

### 2. Backend Setup
```bash
cd backend
npm install
npm start
```
*Note: If PostgreSQL is not running locally, the server will automatically log a warning and fall back to the built-in **In-Memory SQL Simulator**, allowing instant testing out-of-the-box!*

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```

Navigate to `http://localhost:3000` in your web browser.

---

## 👨‍💻 Author

**Bathini Indra Sena Reddy**  
*AI Engineer | MLOps & Full-Stack Developer*  
[LinkedIn](https://linkedin.com) \| [GitHub](https://github.com/indrareddy12)
