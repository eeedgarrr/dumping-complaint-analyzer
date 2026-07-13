# Dumping Complaint Analyzer

Simple React + TypeScript + Node.js app that uses the Gemini API to parse illegal dumping complaints into structured fields: **location**, **waste type**, **risk level**, and **suggested action**.

## Setup

### 1. Get a Gemini API key

Create a key at [Google AI Studio](https://aistudio.google.com/apikey).

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key
npm install
npm run dev
```

Backend runs at `http://localhost:3001`.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` to the backend.

## API

`POST /api/analyze`

```json
{ "complaint": "Pile of tires dumped near Oak Ave park entrance..." }
```

Response:

```json
{
  "location": "Oak Ave park entrance",
  "wasteType": "Tires",
  "riskLevel": "Medium",
  "suggestedAction": "Dispatch sanitation crew and photograph for citation."
}
```

## Interview talking points

- Frontend calls `POST /api/analyze` with the complaint text.
- Backend prompts Gemini (`gemini-3.1-flash-lite`) to return JSON only.
- Response is validated/normalized (especially `riskLevel`) before sending to the client.
- Vite proxy avoids CORS issues in local development.
