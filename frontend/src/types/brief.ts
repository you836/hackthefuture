export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  badge: string;
  description: string;
}

export interface RequirementItem {
  item: string;
  evidence: string;
  explanation: string;
}

export type QuestionPriority = 'High' | 'Medium' | 'Low';

export interface ClarificationQuestion {
  question: string;
  priority: QuestionPriority;
}

export interface AnalysisResponse {
  original_request: string;
  engine_used: string;
  confirmed: RequirementItem[];
  unclear: RequirementItem[];
  missing: RequirementItem[];
  project_brief: string;
  deliverables: string[];
  questions: ClarificationQuestion[];
}

export interface EditableDeliverable {
  id: string;
  title: string;
  checked: boolean;
}

export interface EditableQuestion {
  id: string;
  question: string;
  priority: QuestionPriority;
  selected: boolean;
}

export interface BriefExchange {
  id: string;
  userMessage: string;
  modelId: string;
  analysis: AnalysisResponse;
  projectBrief: string;
  deliverables: EditableDeliverable[];
  questions: EditableQuestion[];
}

export interface BriefThread {
  id: string;
  title: string;
  createdAt: number;
  exchanges: BriefExchange[];
}
