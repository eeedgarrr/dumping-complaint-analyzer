import "dotenv/config";
import cors from "cors";
import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";

const app = express();
const PORT = process.env.PORT || 3001;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash-lite";

if (!process.env.GEMINI_API_KEY) {
  console.warn("Warning: GEMINI_API_KEY is not set in .env");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `You are an assistant that analyzes illegal dumping complaints.
Extract structured information from the complaint text.

Return ONLY valid JSON with this exact shape (no markdown, no extra text):
{
  "location": "string - where the dumping occurred",
  "wasteType": "string - type of waste described",
  "riskLevel": "Low" | "Medium" | "High",
  "suggestedAction": "string - recommended next step for authorities or the reporter"
}

Rules:
- If a field is unclear, make a reasonable inference and keep it concise.
- riskLevel must be exactly one of: Low, Medium, High.
- suggestedAction should be practical and specific.`;

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/analyze", async (req, res) => {
  try {
    const { complaint } = req.body;

    if (!complaint || typeof complaint !== "string" || !complaint.trim()) {
      return res.status(400).json({ error: "complaint text is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
    }

    const model = genAI.getGenerativeModel({
      model: MODEL,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const result = await model.generateContent([
      { text: SYSTEM_PROMPT },
      { text: `Complaint:\n${complaint.trim()}` },
    ]);

    const raw = result.response.text();
    const parsed = JSON.parse(raw);

    const analysis = {
      location: String(parsed.location ?? "Unknown"),
      wasteType: String(parsed.wasteType ?? "Unknown"),
      riskLevel: normalizeRisk(parsed.riskLevel),
      suggestedAction: String(parsed.suggestedAction ?? "Investigate further"),
    };

    res.json(analysis);
  } catch (err) {
    console.error("Analyze error:", err);
    res.status(500).json({
      error: "Failed to analyze complaint",
      details: err instanceof Error ? err.message : "Unknown error",
    });
  }
});

function normalizeRisk(value) {
  const level = String(value ?? "").trim().toLowerCase();
  if (level === "low") return "Low";
  if (level === "high") return "High";
  return "Medium";
}

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT} (model: ${MODEL})`);
});
