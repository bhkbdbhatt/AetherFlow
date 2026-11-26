# System Architecture Document — AetherFlow AI

## 1. Architectural Overview
AetherFlow AI is a full-stack web application built on React, TypeScript, Tailwind CSS, Vite, Express, and Firebase (Firestore & Auth).

## 2. Component Stack
- **Frontend (Client):** React 19 SPA, Tailwind CSS v4, Recharts telemetry visualizations, Lucide icons.
- **Backend (Server):** Node.js Express server running with Vite middleware in development (`server.ts`).
- **AI Integration:** Official `@google/genai` SDK using `gemini-4-hydrogen` with server-side API key isolation.
- **Data & Auth Layer:** Firebase Firestore (document persistence for eval runs, test cases, changelogs, and users) and Firebase Auth (Google, GitHub, Microsoft, Apple, Email).

## 3. Security & Data Flow
1. All API keys (`GEMINI_API_KEY`) remain strictly server-side in environment variables.
2. Firestore security rules enforce authenticated read/write operations and role-based permissions.
3. Automated test automation workers continuously monitor system telemetry and flag regressions.
