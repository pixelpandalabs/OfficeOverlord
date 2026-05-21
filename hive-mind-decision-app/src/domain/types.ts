export type RiskMode = 'conservative' | 'balanced' | 'aggressive';
export type AssetType = 'stock' | 'etf' | 'cash';
export type Verdict = 'buy' | 'buy-small' | 'watch' | 'avoid';

export interface Holding {
  ticker: string;
  name: string;
  type: AssetType;
  shares: number;
  averageCost: number;
  currentPrice: number;
  sector: string;
  sleeve: 'core' | 'aggressive' | 'cash';
}

export interface MarketFact {
  ticker: string;
  summary: string;
  fundamentalsScore: number;
  momentumScore: number;
  sentimentScore: number;
  macroFitScore: number;
  volatilityScore: number;
  expenseRatio?: number;
  riskNotes: string[];
}

export interface AgentOpinion {
  agentName: string;
  ticker: string;
  score: number;
  confidence: number;
  thesis: string;
  risk: string;
}

export interface RecommendationLine {
  ticker: string;
  name: string;
  dollarAmount: number;
  verdict: Verdict;
  sleeve: 'core' | 'aggressive' | 'cash';
  thesis: string;
  risks: string[];
}

export interface HiveRecommendation {
  createdAt: string;
  contributionAmount: number;
  riskMode: RiskMode;
  lines: RecommendationLine[];
  agentOpinions: AgentOpinion[];
  masterSummary: string;
  bearCase: string;
  calmNote: string;
  confidence: number;
  userAction?: 'planned' | 'bought' | 'skipped';
  userActionNote?: string;
}
