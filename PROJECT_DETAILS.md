# Project Overview: VC Intelligence Interface

This document provides a clear, high-level explanation of how the application is built and how its different parts communicate.

---

## 1. The Big Picture (Architecture)
The project is built using the **MERN Stack** (MongoDB, Express, React, Node.js).
- **Frontend (Client):** A React application written in **TypeScript** for safety. It uses **Tailwind CSS 4** for styling, **Lucide Icons**, and the **Plus Jakarta Sans** font for a premium VC-grade aesthetic.
- **Backend (Server):** A Node.js server using **Express** to handle requests.
- **Database:** **MongoDB** (via Mongoose) stores all company, list, and search data.

---

## 2. Design System & UX
The interface is designed to feel like a high-fidelity productivity tool for Venture Capitalists:
- **Typography:** Uses "Plus Jakarta Sans" with heavy (black) weights for headers to create a bold, authoritative look.
- **Visual Depth:** Leverages large border-radii (`rounded-[40px]`), deep shadows, and subtle slate backgrounds (`bg-slate-50`) to create a tiered, modern UI.
- **Data Visualization:** Companies are presented in high-density tables with rich metadata badges and a dedicated **Match Fidelity (Thesis Score)** visualization.
- **Performance:** Implements **Skeleton Screens** during data fetching to eliminate layout shift and improve perceived speed.
- **Interactions:** Enhanced with smooth transitions, hover-scale effects, and professional workflow actions (Shortlist, Move to List).

---

## 3. Database Design (How we store data)
We have three main "collections" in our database:

### **A. Company**
Stores all information about a venture-backed company.
- **Fields:** Name, Website, Sector, Stage, Location, Funding.
- **Signals:** A timeline of hiring, product launches, or funding news.
- **Thesis Score:** A 0-100 numerical value representing how well the company fits a VC's investment thesis.
- **Enrichment Data:** AI-generated summaries and keywords extracted from their website.

### **B. List**
Allows users to group companies into collections.
- **Fields:** Name, Description.
- **Relationships:** Contains an array of `Company` IDs.

### **C. SavedSearch**
Stores the filters a user applied on the "Discover" page.
- **Fields:** Name, Filters (Sector, Stage, Search Term).

---

## 3. API Endpoints (The "Bridge")
The frontend talks to the backend using these main URL calls:

### **Company Endpoints**
- `GET /api/companies`: Retrieves a list of companies (supports searching and filtering).
- `GET /api/companies/:id`: Gets full details for one specific company.
- `PATCH /api/companies/:id`: Updates a company (e.g., toggling the "Saved" star).
- `POST /api/companies/:id/enrich`: Triggers the AI to scrape the company's website and update its profile.

### **List Endpoints**
- `GET /api/lists`: Shows all your custom collections.
- `POST /api/lists`: Creates a new list.
- `POST /api/lists/:listId/companies/:companyId`: Adds a company to a list.
- `DELETE /api/lists/:listId/companies/:companyId`: Removes a company from a list.

### **Saved Search Endpoints**
- `GET /api/saved-searches`: Retrieves all saved filter configurations.
- `POST /api/saved-searches`: Saves current filters for later use.

---

## 4. Key Logic: Live Enrichment
When you click **"Enrich Profile"**, the following happens:
1. The **Backend** receives the request and fetches the company's website URL.
2. It uses a tool called **Cheerio** to "scrape" the text content from the website.
3. This text is sent to an **AI model** (OpenAI).
4. The AI extracts a summary, "what they do" bullets, keywords, and a **Thesis Score**.
5. The **Database** is updated, and the **Frontend** refreshes to show the new, rich data.

---

## 5. How to Run the Project
1. **Start MongoDB:** Ensure your local MongoDB instance is running.
2. **Seed Data:** 
   ```bash
   cd server
   npm run seed
   ```
3. **Run Application:**
   From the project root:
   ```bash
   npm run dev
   ```
4. **Access UI:** Open `http://localhost:5173`.
