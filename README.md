# VC Intelligence Interface + Live Enrichment

A MERN-stack application for VC sourcing and triage, inspired by Harmonic-style workflows. This tool allows users to discover companies, manage lists, and perform live enrichment of company data using AI.

## 🚀 Features

### Core Workflow
- **Discover:** Search and filter through a database of companies.
- **Profile:** Detailed company views with signals, notes, and history.
- **Enrich:** Server-side AI-powered scraping to fetch real-time data from company websites.
- **Action:** Save companies to custom lists, add notes, and export data.

### Pages & Components
- **Intelligence Dashboard (`/`):** Real-time market pulse with high-level metrics and recent activity.
- **Company Directory (`/companies`):** Sortable and paginated table with advanced filters.
- **Company Profile (`/companies/:id`):** Full overview, timeline, and enrichment trigger.
- **Lists Management (`/lists`):** Custom collections of companies with export functionality.
- **Saved Searches (`/saved`):** Persistent search configurations.

## 🛠 Tech Stack

- **Frontend:** React (Vite), TypeScript, Tailwind CSS, Lucide Icons, TanStack Query.
- **Backend:** Node.js, Express, MongoDB (Mongoose).
- **AI/Enrichment:** OpenAI/Anthropic (via server-side endpoints).
- **Deployment:** Vercel (Frontend), Railway/Render (Backend).

## 📋 Roadmap

### Phase 1: Setup & Scaffolding (Done ✅)
- [x] Initialize Backend (Express + Mongoose)
- [x] Initialize Frontend (Vite + React + TS + Tailwind 4)
- [x] Configure Project Structure & Shared Types
- [x] Database Connection & Basic Error Handling

### Phase 2: Data Modeling & Seeding (Done ✅)
- [x] Define Company and List Schemas
- [x] Create Seeding Script with Mock Company Data
- [x] Basic CRUD API Endpoints

### Phase 3: Core UI - Discovery (Done ✅)
- [x] App Shell (Sidebar & Navigation)
- [x] Company Table (Pagination, Sorting, Filtering)
- [x] Global Search UI

### Phase 4: Company Profiles & Enrichment (Done ✅)
- [x] Company Detail View
- [x] Live Enrichment Server-Side Logic (Scraping + Mock AI Fallback)
- [x] Enrichment UI (Loading states, Result display)
- [x] Backend Functionality Verified (API & Database)

### Phase 5: Persistence & Actions (Done ✅)
- [x] Lists CRUD (Create, Add/Remove Companies)
- [x] Export to CSV/JSON
- [x] Saved Searches persistence
- [x] Bulk actions (selection, delete, add to list)

## 🐳 Docker Development (Recommended)

The easiest way to run the entire stack (including MongoDB) locally is using Docker.

### 1. Setup Environment
Create a `.env` file in the **root directory** with your OpenAI key:
```bash
OPENAI_API_KEY=sk-xxxx...
```

### 2. Run the App
From the project root, run:
```bash
docker-compose -f docker-compose.dev.yml up --build
```

- **Frontend:** `http://localhost:5173` (with hot-reloading)
- **Backend:** `http://localhost:5000`
- **MongoDB:** `mongodb://localhost:27017`

### 3. Seed the Database
While the containers are running, open a new terminal and run:
```bash
docker exec -it vc-backend-dev npm run seed
```

## 🛠 Manual Local Setup (Non-Docker)
1. Seed the database with mock companies:
   ```bash
   cd server
   npm run seed
   ```

2. Start the development servers (concurrently from root):
   ```bash
   npm run dev
   ```

3. Open your browser at `http://localhost:5173`.

### Testing
To run the automated frontend tests:
```bash
cd client
npm run test
```

### Enrichment Setup
To use real AI enrichment (instead of mock data), add your OpenAI API key to `server/.env`:
```bash
OPENAI_API_KEY=sk-xxxx...
```
