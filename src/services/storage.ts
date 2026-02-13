import type { ProjectConfig, GlobalSettings, ContentItem, SourceConfig, AIProvider } from '../types';

const KEYS = {
  PROJECTS: 'curatorbot_projects',
  SETTINGS: 'curatorbot_settings',
  ITEMS: 'curatorbot_items',
} as const;

function generateId(): string {
  return crypto.randomUUID();
}

const SEED_PROJECTS: ProjectConfig[] = [
  {
    id: generateId(),
    name: 'Montreal Culture',
    icon: 'feather',
    sources: [
      { name: 'MTL Blog', url: 'https://www.mtlblog.com' },
      { name: 'Tourisme Montréal', url: 'https://www.mtl.org' },
      { name: 'Montreal Gazette Events', url: 'https://montrealgazette.com/category/entertainment' },
    ],
    scanCount: 5,
    telegramChatId: '',
    telegramToken: '',
    prompts: {
      discovery: `Search for upcoming cultural events in Montreal this week. Include festivals, art exhibitions, live music, and community gatherings. For each event return a JSON array with objects containing: title, date, location, url, source, and a brief description. Focus on unique, lesser-known events.`,
      enrichment: `You are a poetic Persian storyteller. Take the following event data and write a beautiful, engaging narrative in Farsi (Persian) for each event. Use poetic language and cultural references. Format each as a Telegram-ready message with emojis and proper RTL formatting. Keep each under 300 words.`,
    },
  },
  {
    id: generateId(),
    name: 'Rental Scanner',
    icon: 'home',
    sources: [
      { name: 'Kijiji', url: 'https://www.kijiji.ca' },
      { name: 'Facebook Marketplace', url: 'https://www.facebook.com/marketplace' },
      { name: 'Craigslist Montreal', url: 'https://montreal.craigslist.org' },
    ],
    scanCount: 5,
    telegramChatId: '',
    telegramToken: '',
    prompts: {
      discovery: `Search for apartment rentals in Montreal under $1500/month. Look for recent listings. For each listing return a JSON array with objects containing: title, price, neighborhood, bedrooms, url, source, and key features. Prioritize listings posted in the last 48 hours.`,
      enrichment: `You are a professional real estate copywriter fluent in both English and Farsi. Take the following rental data and create bilingual Telegram-ready ads. Start with a clean English summary, then provide a Farsi translation below. Include key details: price, location, bedrooms, and standout features. Use relevant emojis. Keep each ad under 200 words total.`,
    },
  },
];

/** Migrate old projects that used `sources: string` or `sources: string[]` to the new `sources: SourceConfig[]` shape */
function migrateProject(p: Record<string, unknown>): ProjectConfig {
  let sources: SourceConfig[];
  if (typeof p.sources === 'string') {
    sources = (p.sources as string)
      .split(',')
      .map((s: string) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name, url: '' }));
  } else if (Array.isArray(p.sources)) {
    sources = (p.sources as unknown[]).map((s) => {
      if (typeof s === 'string') return { name: s, url: '' };
      if (s && typeof s === 'object' && 'name' in s) return s as SourceConfig;
      return { name: String(s), url: '' };
    });
  } else {
    sources = [];
  }

  return {
    id: (p.id as string) ?? generateId(),
    name: (p.name as string) ?? '',
    icon: (p.icon as string) ?? 'feather',
    sources,
    scanCount: typeof p.scanCount === 'number' ? (p.scanCount as number) : 5,
    telegramChatId: (p.telegramChatId as string) ?? '',
    telegramToken: (p.telegramToken as string) ?? '',
    prompts: (p.prompts as ProjectConfig['prompts']) ?? { discovery: '', enrichment: '' },
  };
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export const StorageService = {
  // --- Projects ---
  getProjects(): ProjectConfig[] {
    const raw = read<Record<string, unknown>[]>(KEYS.PROJECTS);
    if (!raw || raw.length === 0) {
      write(KEYS.PROJECTS, SEED_PROJECTS);
      return SEED_PROJECTS;
    }
    const migrated = raw.map(migrateProject);
    // Persist migration if anything changed
    write(KEYS.PROJECTS, migrated);
    return migrated;
  },

  saveProject(project: ProjectConfig): void {
    const projects = this.getProjects();
    const idx = projects.findIndex((p) => p.id === project.id);
    if (idx >= 0) {
      projects[idx] = project;
    } else {
      projects.push(project);
    }
    write(KEYS.PROJECTS, projects);
  },

  deleteProject(id: string): void {
    const projects = this.getProjects().filter((p) => p.id !== id);
    write(KEYS.PROJECTS, projects);
    // Also remove related items
    const items = this.getItems().filter((i) => i.projectId !== id);
    write(KEYS.ITEMS, items);
  },

  // --- Settings ---
  getSettings(): GlobalSettings {
    const saved = read<Record<string, unknown>>(KEYS.SETTINGS);
    if (!saved) {
      return { aiProvider: 'openai', apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o', geminiKey: '' };
    }
    // Migrate old geminiKey-only settings (from very old version)
    if ('geminiKey' in saved && !('aiProvider' in saved)) {
      const migrated: GlobalSettings = {
        aiProvider: 'gemini',
        apiKey: (saved.geminiKey as string) || '',
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
        model: 'gemini-2.0-flash',
        geminiKey: (saved.geminiKey as string) || '',
      };
      write(KEYS.SETTINGS, migrated);
      return migrated;
    }
    return {
      aiProvider: (saved.aiProvider as AIProvider) || 'openai',
      apiKey: (saved.apiKey as string) || '',
      baseUrl: (saved.baseUrl as string) || 'https://api.openai.com/v1',
      model: (saved.model as string) || 'gpt-4o',
      geminiKey: (saved.geminiKey as string) || '',
    };
  },

  saveSettings(settings: GlobalSettings): void {
    write(KEYS.SETTINGS, settings);
  },

  // --- Content Items ---
  getItems(projectId?: string): ContentItem[] {
    const items = read<ContentItem[]>(KEYS.ITEMS) ?? [];
    return projectId ? items.filter((i) => i.projectId === projectId) : items;
  },

  saveItem(item: ContentItem): void {
    const items = this.getItems();
    const idx = items.findIndex((i) => i.id === item.id);
    if (idx >= 0) {
      items[idx] = item;
    } else {
      items.push(item);
    }
    write(KEYS.ITEMS, items);
  },

  saveItems(newItems: ContentItem[]): void {
    const existing = this.getItems();
    const merged = [...existing];
    for (const item of newItems) {
      const idx = merged.findIndex((i) => i.id === item.id);
      if (idx >= 0) {
        merged[idx] = item;
      } else {
        merged.push(item);
      }
    }
    write(KEYS.ITEMS, merged);
  },

  deleteItem(id: string): void {
    const items = this.getItems().filter((i) => i.id !== id);
    write(KEYS.ITEMS, items);
  },

  clearItems(projectId: string): void {
    const items = this.getItems().filter((i) => i.projectId !== projectId);
    write(KEYS.ITEMS, items);
  },
};
