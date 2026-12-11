# Chofia's Glam — Starting Frontend Repository

A Vite + React (JavaScript) web application designed for **Chofia's Glam**, built with a pink and gold aesthetic, percentage-based responsive styling (zero `px` length units), and a clean service layer ready for future C# / SQL Server (SSMS) API integration.

## Quick Start

1. Open a terminal inside the `chofias-glam` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the local dev server:
   ```bash
   npm run dev
   ```

## How to Customize

- **Menu Items (`public/data/menu.csv`):** Edit this CSV file to update categories, service names, descriptions, durations, and prices. Because it lives in `public/data/`, it loads dynamically at runtime without rebuilding.
- **Review Photos (`src/assets/reviews/`):** Drop any `.jpg`, `.jpeg`, `.png`, `.webp`, or `.svg` images directly into `src/assets/reviews/`. The Reviews page automatically scans that folder via Vite's `import.meta.glob` and renders them in cards—no code changes needed.
- **Home Photos (`src/assets/home/`):** Replace the placeholder SVGs or update `src/pages/Home.jsx` with your salon photos.
- **Booking Recipient Email (`src/services/apiService.js`):** Update `SALON_RECIPIENT_EMAILS` with your hardcoded email or comma-separated email list. When you later build your C# / SQL Server backend, swap the implementations inside `src/services/apiService.js` with `fetch()` calls to your ASP.NET Core endpoints without touching your UI components.
