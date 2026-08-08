<div align="center">

# 🎙️ AI Voice Co-Pilot for Inside Sales

### AI-powered real-time sales assistance for Pay-in-3 Zero-Cost EMI

**An AI-powered Voice Co-Pilot that assists inside sales agents during customer conversations —**
**understanding intent, surfacing product & KYC info, recommending next-best actions, and automating post-call CRM updates and follow-ups.**

![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/API-Express.js-000000?logo=express&logoColor=white)
![AI](https://img.shields.io/badge/Powered%20by-LLM-8A2BE2)
![Status](https://img.shields.io/badge/Status-Hackathon%20MVP-orange)
![License](https://img.shields.io/badge/License-MIT-blue)

</div>

---

## 📑 Table of Contents

- [Problem Statement](#-1-problem-statement)
- [Solution](#-2-solution)
- [Key Features](#-3-key-features)
- [System Architecture](#️-4-system-architecture)
- [AI Workflow](#-5-ai-workflow)
- [Technology Stack](#️-6-technology-stack)
- [Project Structure](#-7-project-structure)
- [API Architecture](#-8-api-architecture)
- [How to Run](#️-9-how-to-run)
- [Application Screenshots](#️-10-application-screenshots)
- [Privacy & Security](#-11-privacy--security)
- [Business Impact](#-12-business-impact)
- [Future Scope](#-13-future-scope)
- [Team](#-14-team)
- [Hackathon Deliverables](#-15-hackathon-deliverables)

---

## 📌 1. Problem Statement

A fintech company has launched a **Pay-in-3, zero-cost EMI** affordability product.

Sales and marketing teams need to explain this offering to customers and help them complete onboarding. However, handling every customer conversation manually creates several challenges:

- Sales agents need to remember product information during calls.
- Customers ask questions about Pay-in-3 and KYC requirements.
- Important customer intent may be missed during conversations.
- Sales agents have to manually write call notes.
- Follow-ups can be forgotten.
- CRM records may not be updated consistently.
- Handling a large number of customer conversations manually is difficult to scale.

**Goal:** Improve sales effectiveness and conversion by providing AI assistance during and after customer conversations.

---

## 💡 2. Solution

We propose an **AI Voice Co-Pilot for Inside Sales** — a system that assists sales agents in real time during customer conversations.

The AI:

1. Captures the customer's voice.
2. Converts speech into text.
3. Understands customer intent.
4. Detects customer sentiment.
5. Identifies requirements such as product and budget.
6. Retrieves relevant Pay-in-3 and KYC information.
7. Suggests an appropriate response to the sales agent.
8. Recommends the next best action.
9. Generates CRM information automatically.
10. Generates a call summary.
11. Generates a personalized follow-up email.

> 🧭 The AI **supports** the sales agent — it does not replace human decision-making.

---

## ⭐ 3. Key Features

### 🎙️ Live Voice Transcription

Customer speech is converted into a live transcript in real time.

```text
Customer: "I want to buy a laptop worth ₹60,000."
```

### 🧠 AI Intent Detection

The AI identifies what the customer wants.

```text
Intent:   Purchase Laptop
Interest: High
Budget:   ₹60,000
```

### 📚 Product & KYC Knowledge

The AI retrieves information from the available product and KYC knowledge base.

```text
Pay-in-3 Plan
✓ Zero Interest
✓ Three Payments

Required KYC
✓ Aadhaar
✓ PAN
✓ Mobile Verification
```

### 💬 AI Suggested Reply

The AI provides a ready-to-use response for the sales agent.

```text
Suggested Reply:
"Sir, you can purchase the laptop using our Pay-in-3 plan.
The amount can be divided into three payments without interest."
```

---

## 🏗️ 4. System Architecture

The diagram below shows the complete end-to-end flow — from the customer's voice input through the AI Co-Pilot engine, into agent-facing tools, and out to CRM, analytics, and business impact.

![System Architecture](architecture/system-architecture.png)


<details>
<summary>📋 Text-based architecture (component view)</summary>

```text
                    ┌─────────────────┐
                    │    CUSTOMER      │
                    └────────┬────────┘
                             ▼
                    ┌─────────────────┐
                    │   VOICE CALL     │
                    └────────┬────────┘
                             ▼
                    ┌─────────────────┐
                    │ SPEECH-TO-TEXT   │
                    └────────┬────────┘
                             ▼
              ┌─────────────────────────────┐
              │       REACT FRONTEND         │
              │                              │
              │  • Live Transcript           │
              │  • AI Suggestions            │
              │  • Customer Information      │
              │  • CRM Information           │
              └──────────────┬───────────────┘
                             ▼
              ┌─────────────────────────────┐
              │     NODE.JS + EXPRESS        │
              │  Routes → Controllers        │
              │         → Services           │
              └──────────────┬───────────────┘
                             ▼
              ┌─────────────────────────────┐
              │        AI SERVICES           │
              │                              │
              │  • Intent Detection          │
              │  • Sentiment Analysis        │
              │  • Knowledge Retrieval       │
              │  • Suggested Reply           │
              │  • Next Best Action          │
              │  • CRM Generation            │
              │  • Summary Generation        │
              │  • Email Generation          │
              │  • Self Check                │
              └──────────────┬───────────────┘
                 ┌───────────┴───────────┐
                 ▼                       ▼
       ┌─────────────────┐      ┌─────────────────┐
       │ Product / KYC    │      │ Customer / CRM   │
       │ Knowledge        │      │ Data             │
       └─────────────────┘      └─────────────────┘
                             ▼
                  ┌────────────────────┐
                  │  SALES DASHBOARD    │
                  └────────────────────┘
```

</details>

---

## 🤖 5.1. AI Workflow


![AI Workflow](architecture/ai-workflow.png)



```text
Customer Speech
      │
      ▼
Speech-to-Text
      │
      ▼
Live Transcript
      │
      ▼
Intent Detection
      │
      ▼
Sentiment Analysis
      │
      ▼
Requirement Extraction
      │
      ├── Product
      ├── Budget
      ├── Need
      └── Interest
      │
      ▼
Product & KYC Knowledge Retrieval
      │
      ▼
AI Suggested Reply
      │
      ▼
Next Best Action
      │
      ▼
Self Check / Validation
      │
      ▼
CRM Update
      │
      ▼
Call Summary
      │
      ▼
Follow-up Email
```

---
# 👤 5.2. User Journey

![User Journey](architecture/user-journey.png)

## 🛠️ 6. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React, Vite, React Router, CSS / Bootstrap, React Icons, Chart.js |
| **Backend** | Node.js, Express.js, REST APIs |
| **AI** | LLM, Speech-to-Text, Intent Detection, Sentiment Analysis, Product & KYC Retrieval (RAG), Suggested Reply, Next Best Action, Call Summary, Follow-up Email |
| **Data (Hackathon MVP)** | JSON-based data |
| **Data (Future)** | MongoDB / MongoDB Atlas |

---

## 📁 7. Project Structure

```text
AI-Voice-CoPilot/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       ├── hooks/
│       ├── context/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── src/
│   ├── config/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── middleware/
│   ├── models/
│   ├── prompts/
│   ├── utils/
│   ├── logs/
│   ├── data/
│   ├── app.js
│   └── server.js
│
├── architecture/
│
├── docs/
│   └── screenshots/
│
├── ppt/
│
├── README.md
│
└── .gitignore
```

---

## 🔌 8. API Architecture

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/login` | Sales agent login |
| GET | `/api/dashboard` | Dashboard information |
| GET | `/api/customers` | Get customers |
| GET | `/api/customer/:id` | Get customer details |
| POST | `/api/transcript` | Process transcript |
| POST | `/api/ai/analyze` | Analyze customer conversation |
| GET | `/api/products` | Get product information |
| GET | `/api/kyc` | Get KYC information |
| POST | `/api/crm/update` | Update CRM information |
| POST | `/api/summary` | Generate call summary |
| POST | `/api/email` | Generate follow-up email |
| GET | `/api/history` | Get previous calls |

---

## ▶️ 9. How to Run

### Prerequisites

- Node.js
- npm
- Git

### Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd AI-Voice-CoPilot
```

### Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

### Run Backend

Open another terminal:

```bash
cd backend
npm install
npm run dev
```

Backend runs at: **http://localhost:5000**

### Environment Variables

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
AI_API_KEY=your_api_key_here
JWT_SECRET=your_secret_here
```

---

## 🖼️ 10. Application Screenshots

### Dashboard

Real-time overview of today's calls, completed calls, pending calls, AI status, quick actions, and recent activity.

![Dashboard](docs/screenshots/dashboard.png)

### Login

![Login Page](docs/screenshots/login.png)

### Customer Details

![Customer Details](docs/screenshots/customer-details.png)

### Live Call

![Live Call](docs/screenshots/live-call.png)

### Analytics

![Analytics](docs/screenshots/analytics.png)

### Call History

![Call History](docs/screenshots/call-history.png)

> 📌 **Note:** Add your screenshot images to `docs/screenshots/` with the exact filenames referenced above (`login.png`, `customer-details.png`, `live-call.png`, `analytics.png`, `call-history.png`) so they render correctly on GitHub.

---

## 🔐 11. Privacy & Security

The system is designed with the following principles:

- Customer consent for voice recording and AI assistance.
- Protection of customer information.
- Secure handling of authentication credentials.
- API keys stored using environment variables.
- Human oversight for important sales and financial decisions.
- Product and KYC information retrieved from approved sources.
- AI responses validated before being presented to the customer.

> The AI acts as an **assistant** to the sales agent and does not replace human decision-making.

---

## 📈 12. Business Impact

The AI Voice Co-Pilot is designed to help sales teams:

- Reduce manual note-taking.
- Improve response speed during customer calls.
- Identify customer intent more effectively.
- Provide consistent product and KYC information.
- Recommend appropriate next actions.
- Reduce missed follow-ups.
- Improve CRM data quality.
- Support higher sales conversion.

### Key Metrics

- Conversion Rate
- Call Completion Rate
- Follow-up Completion Rate
- Average Call Handling Time
- Customer Interest Rate
- AI Suggestion Acceptance Rate

---

## 🚀 13. Future Scope

| Area | Description |
|---|---|
| **Multilingual Voice Support** | Support regional languages such as Telugu, Hindi, Tamil, and Kannada. |
| **Real-Time Voice AI** | Enable real-time voice interaction between customers and the AI assistant. |
| **Advanced RAG** | Use a vector database for scalable product, KYC, and FAQ knowledge retrieval. |
| **CRM Integration** | Integrate with enterprise CRM platforms. |
| **Predictive Lead Scoring** | Predict the probability of customer conversion. |
| **Advanced Sales Coaching** | Analyze sales conversations and provide personalized coaching to agents. |
| **Real-Time Sales Analytics** | Provide managers with live sales performance and conversion insights. |
| **Enterprise Deployment** | Move from MVP JSON storage to a scalable production database and cloud infrastructure. |

---

## 👥 14. Team

| Role | Name |
|---|---|
| Team Lead & Full-Stack Developer | Israth Yasin Ahamad |
| Solution Architect & AI Innovation & Documentation Lead | Nunna Guru Sai Thanmai |

---

## 🏆 15. Hackathon Deliverables

- ✅ Working AI Voice Co-Pilot MVP
- ✅ Frontend application
- ✅ Backend API layer
- ✅ AI workflow
- ✅ System architecture
- ✅ GitHub repository
- ✅ Technical documentation
- ✅ Business presentation
- ✅ Live product demonstration

---

<div align="center">

Made with ❤️ for smarter, faster, more human sales conversations.

</div>
