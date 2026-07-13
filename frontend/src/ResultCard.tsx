import type { AnalysisResult } from "./types";

export function ResultCard({ result }: { result: AnalysisResult }) {
  return (
    <section className="result" aria-live="polite">
      <h2>Analysis</h2>
      <dl>
        <div>
          <dt>Location</dt>
          <dd>{result.location}</dd>
        </div>
        <div>
          <dt>Waste type</dt>
          <dd>{result.wasteType}</dd>
        </div>
        <div>
          <dt>Risk level</dt>
          <dd>
            <span className={`badge risk-${result.riskLevel.toLowerCase()}`}>
              {result.riskLevel}
            </span>
          </dd>
        </div>
        <div>
          <dt>Suggested action</dt>
          <dd>{result.suggestedAction}</dd>
        </div>
      </dl>
    </section>
  );
}
