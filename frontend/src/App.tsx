import { useState } from "react";
import type { AnalysisResult } from "./types";
import { ResultCard } from "./ResultCard";

const SAMPLE =
  "Large pile of construction debris and broken concrete dumped behind the warehouse on Maple Street near the river. Looks like asbestos tiles mixed in. Kids play nearby.";

const API_URL = import.meta.env.VITE_API_URL ?? "";

export default function App() {
  const [complaint, setComplaint] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complaint }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.details || "Request failed");
      }

      setResult(data as AnalysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>Dumping Complaint Analyzer</h1>
        <p>
          Paste an illegal dumping report. Gemini extracts location, waste type,
          risk, and action.
        </p>
      </header>

      <form className="form" onSubmit={handleAnalyze}>
        <label htmlFor="complaint">Complaint text</label>
        <textarea
          id="complaint"
          value={complaint}
          onChange={(e) => setComplaint(e.target.value)}
          placeholder="Describe the illegal dumping incident..."
          rows={6}
          required
        />
        <div className="actions">
          <button
            type="button"
            className="ghost"
            onClick={() => setComplaint(SAMPLE)}
          >
            Use sample
          </button>
          <button type="submit" disabled={loading || !complaint.trim()}>
            {loading ? "Analyzing…" : "Analyze"}
          </button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}
      {result && <ResultCard result={result} />}
    </div>
  );
}
