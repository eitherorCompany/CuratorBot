export interface SourceConfig {
  name: string;
  url: string;
}

export interface ProjectConfig {
  id: string;
  name: string;
  icon: string;
  sources: SourceConfig[];
  scanCount: number;
  telegramChatId: string;
  telegramToken: string;
  prompts: {
    discovery: string;
    enrichment: string;
  };
}

export type AIProvider =
  | 'openai'
  | 'gemini'
  | 'agentrouter'
  | 'deepseek'
  | 'glm'
  | 'kimi'
  | 'groq'
  | 'mistral'
  | 'ollama'
  | 'custom';

export interface GlobalSettings {
  aiProvider: AIProvider;
  apiKey: string;
  baseUrl: string;
  model: string;
  geminiKey: string;
}

export type ContentStatus = 'RAW' | 'PENDING' | 'APPROVED';

export interface ContentItem {
  id: string;
  projectId: string;
  status: ContentStatus;
  title: string;
  subtitle: string;
  url: string;
  source: string;
  image: string | null;
  summary_raw: string;
  content_enriched: string;
}
