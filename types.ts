export type View = 'dashboard' | 'candidates' | 'analysis';

export interface Candidate {
  id: number;
  name: string;
  title: string;
  location: string;
  linkedinUrl: string;
  summary: string;
}

export interface AnalysisResult {
  candidateId: number;
  candidateName: string;
  score: number;
  reasoning: string;
  topSkills: string[];
}