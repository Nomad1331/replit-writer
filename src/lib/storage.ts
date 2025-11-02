// Client-side storage utilities using localStorage

export interface BlogDraft {
  id: string;
  title: string;
  content: string;
  date: string;
  wordCount: number;
  keywords?: string;
  tone?: string;
}

export interface AppSettings {
  apiKey: string;
  replitUrl: string;
}

const STORAGE_KEYS = {
  DRAFTS: 'blog_drafts',
  SETTINGS: 'app_settings',
  LAST_GENERATION: 'last_generation',
} as const;

// Settings management
export const saveSettings = (settings: AppSettings): void => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

export const getSettings = (): AppSettings | null => {
  const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return data ? JSON.parse(data) : null;
};

// Drafts management
export const saveDraft = (draft: BlogDraft): void => {
  const drafts = getAllDrafts();
  const existingIndex = drafts.findIndex(d => d.id === draft.id);
  
  if (existingIndex >= 0) {
    drafts[existingIndex] = draft;
  } else {
    drafts.unshift(draft);
  }
  
  localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts));
};

export const getAllDrafts = (): BlogDraft[] => {
  const data = localStorage.getItem(STORAGE_KEYS.DRAFTS);
  return data ? JSON.parse(data) : [];
};

export const getDraft = (id: string): BlogDraft | null => {
  const drafts = getAllDrafts();
  return drafts.find(d => d.id === id) || null;
};

export const deleteDraft = (id: string): void => {
  const drafts = getAllDrafts();
  const filtered = drafts.filter(d => d.id !== id);
  localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(filtered));
};

// Last generation state (for regenerate feature)
export const saveLastGeneration = (data: any): void => {
  localStorage.setItem(STORAGE_KEYS.LAST_GENERATION, JSON.stringify(data));
};

export const getLastGeneration = (): any => {
  const data = localStorage.getItem(STORAGE_KEYS.LAST_GENERATION);
  return data ? JSON.parse(data) : null;
};
