# AetherFlow AI — Conversational AI Testing & Continuous Platform

AetherFlow AI is a production-grade, full-stack conversational AI evaluation, multi-turn simulation, red-teaming, and release platform built for Google AI Studio, Cloud Run, and CI/CD pipelines.

---

## Prerequisites

- **Node.js**: Version 22.x or higher (`node -v`)
- **npm**: Version 10.x or higher (`npm -v`)

---

## Local Instance Setup Guide

### 1. Clone & Navigate to Project Root
```bash
git clone https://github.com/bhkbdbhatt/AetherFlow.git
cd AetherFlow
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` (or create a new `.env` file) in the project root:
```env
PORT=3000
GEMINI_API_KEY=your_google_gemini_api_key_here
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available NPM Scripts

- `npm run dev`: Starts the Express backend proxy server and Vite development middleware on port 3000.
- `npm run build`: Bundles the React frontend for production deployment into `dist/`.
- `npm run preview`: Previews the production bundle locally.
- `npm run lint`: Runs TypeScript typechecking (`tsc --noEmit`).
