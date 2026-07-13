export type RiskLevel = "Low" | "Medium" | "High";

export interface AnalysisResult {
  location: string;
  wasteType: string;
  riskLevel: RiskLevel;
  suggestedAction: string;
}
