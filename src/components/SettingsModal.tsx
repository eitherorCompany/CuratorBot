import { useState, useEffect } from 'react';
import { X, Key, Eye, EyeOff, Globe, Cpu, ChevronDown, Search } from 'lucide-react';
import type { GlobalSettings, AIProvider } from '../types';
import { StorageService } from '../services/storage';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (settings: GlobalSettings) => void;
}

const PROVIDER_PRESETS: Record<AIProvider, { label: string; baseUrl: string; models: string[]; placeholder: string }> = {
  openai: { label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4.1', 'gpt-4.1-mini', 'o4-mini'], placeholder: 'sk-...' },
  gemini: { label: 'Google Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', models: ['gemini-2.0-flash', 'gemini-2.5-flash-preview-04-17', 'gemini-2.5-pro-preview-05-06'], placeholder: 'AIza...' },
  agentrouter: { label: 'AgentRouter', baseUrl: 'https://agentrouter.org/v1', models: ['gpt-5', 'glm-4.5', 'glm-4.6', 'deepseek-v3.1'], placeholder: '' },
  deepseek: { label: 'DeepSeek', baseUrl: 'https://api.deepseek.com', models: ['deepseek-chat', 'deepseek-reasoner'], placeholder: 'sk-...' },
  glm: { label: 'GLM (Zhipu)', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', models: ['glm-4-plus', 'glm-4-flash', 'glm-4'], placeholder: '' },
  kimi: { label: 'Kimi (Moonshot)', baseUrl: 'https://api.moonshot.cn/v1', models: ['moonshot-v1-auto', 'moonshot-v1-32k', 'moonshot-v1-128k'], placeholder: 'sk-...' },
  groq: { label: 'Groq', baseUrl: 'https://api.groq.com/openai/v1', models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'], placeholder: 'gsk_...' },
  mistral: { label: 'Mistral', baseUrl: 'https://api.mistral.ai/v1', models: ['mistral-large-latest', 'mistral-small-latest', 'open-mistral-nemo'], placeholder: '' },
  ollama: { label: 'Ollama (Local)', baseUrl: 'http://localhost:11434/v1', models: ['llama3.1', 'mistral', 'qwen2.5', 'deepseek-r1'], placeholder: 'ollama (no key needed)' },
  custom: { label: 'Custom', baseUrl: '', models: [], placeholder: '' },
};

const EMPTY_SETTINGS: GlobalSettings = { aiProvider: 'openai', apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o', geminiKey: '' };

const inputClass =
  'w-full bg-surface-tertiary border border-border-primary rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-text-primary focus:border-transparent transition-all';

export function SettingsModal({ open, onClose, onSave }: Props) {
  const [settings, setSettings] = useState<GlobalSettings>(EMPTY_SETTINGS);
  const [showKey, setShowKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);

  useEffect(() => { if (open) { setSettings(StorageService.getSettings()); setShowKey(false); setShowGeminiKey(false); } }, [open]);

  if (!open) return null;

  const preset = PROVIDER_PRESETS[settings.aiProvider];

  function handleProviderChange(provider: AIProvider) {
    const p = PROVIDER_PRESETS[provider];
    setSettings({
      ...settings,
      aiProvider: provider,
      baseUrl: p.baseUrl,
      model: p.models[0] ?? settings.model,
    });
  }

  function handleSave() { StorageService.saveSettings(settings); onSave(settings); onClose(); }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-surface-primary rounded-t-lg sm:rounded-lg w-full max-w-lg max-h-[90dvh] sm:max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-border-primary">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-border-secondary shrink-0">
          <h2 className="text-xl font-bold text-text-primary">AI Settings</h2>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-surface-tertiary text-text-tertiary hover:text-text-primary transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto overscroll-contain">
          {/* Gemini Key for Live Search */}
          <div className="bg-surface-secondary border border-border-secondary rounded-lg p-4 space-y-3">
            <label className="flex items-center gap-2 text-sm font-bold text-text-primary">
              <Search size={16} className="text-text-secondary" /> Live Search (Google via Gemini)
            </label>
            <p className="text-xs text-text-secondary leading-relaxed">
              Powers real-time Google searching. Get a free key at <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-text-primary underline decoration-text-tertiary underline-offset-2 hover:decoration-text-primary">aistudio.google.com</a>
            </p>
            <div className="relative">
              <input
                type={showGeminiKey ? 'text' : 'password'}
                value={settings.geminiKey}
                onChange={(e) => setSettings({ ...settings, geminiKey: e.target.value })}
                placeholder="AIza..."
                className={inputClass + ' pr-11 bg-surface-primary'}
              />
              <button type="button" onClick={() => setShowGeminiKey(!showGeminiKey)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary p-1">
                {showGeminiKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="border-t border-border-secondary pt-2">
            <p className="text-[11px] uppercase tracking-wider text-text-tertiary font-bold mb-4">Enrichment AI Provider</p>
          </div>

          {/* Provider */}
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-text-secondary mb-2">
              <Cpu size={14} /> AI Provider
            </label>
            <div className="relative">
              <select
                value={settings.aiProvider}
                onChange={(e) => handleProviderChange(e.target.value as AIProvider)}
                className={inputClass + ' appearance-none pr-10 cursor-pointer'}
              >
                {Object.entries(PROVIDER_PRESETS).map(([key, p]) => (
                  <option key={key} value={key}>{p.label}</option>
                ))}
              </select>
              <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
            </div>
          </div>

          {/* API Key */}
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-text-secondary mb-2">
              <Key size={14} /> API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={settings.apiKey}
                onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                placeholder={preset.placeholder || 'Enter your API key...'}
                className={inputClass + ' pr-11'}
              />
              <button type="button" onClick={() => setShowKey(!showKey)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary p-1">
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Base URL */}
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-text-secondary mb-2">
              <Globe size={14} /> Base URL
            </label>
            <input
              type="text"
              value={settings.baseUrl}
              onChange={(e) => setSettings({ ...settings, baseUrl: e.target.value })}
              placeholder="https://api.example.com/v1"
              className={inputClass}
            />
          </div>

          {/* Model */}
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-text-secondary mb-2">
              <Cpu size={14} /> Model
            </label>
            {preset.models.length > 0 ? (
              <div className="space-y-2">
                <div className="relative">
                  <select
                    value={preset.models.includes(settings.model) ? settings.model : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') setSettings({ ...settings, model: e.target.value });
                    }}
                    className={inputClass + ' appearance-none pr-10 cursor-pointer'}
                  >
                    {preset.models.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                    <option value="__custom__">Custom model...</option>
                  </select>
                  <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
                </div>
                {!preset.models.includes(settings.model) && (
                  <input
                    type="text"
                    value={settings.model}
                    onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                    placeholder="Enter model name..."
                    className={inputClass}
                  />
                )}
              </div>
            ) : (
              <input
                type="text"
                value={settings.model}
                onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                placeholder="Enter model name..."
                className={inputClass}
              />
            )}
          </div>

          <p className="text-xs text-text-tertiary pt-2 border-t border-border-transparent">
            Keys are stored locally in your browser.
          </p>
        </div>

        {/* Footer - always visible */}
        <div className="flex justify-end gap-3 px-4 sm:px-6 py-4 sm:py-5 border-t border-border-secondary shrink-0 bg-surface-primary safe-area-pb">
          <button onClick={onClose} className="px-4 py-2 text-sm font-bold rounded-md hover:bg-surface-tertiary text-text-secondary transition-colors">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm bg-btn-primary-bg text-btn-primary-text hover:bg-btn-primary-hover rounded-md font-bold transition-colors shadow-sm">Save Settings</button>
        </div>
      </div>
    </div>
  );
}
