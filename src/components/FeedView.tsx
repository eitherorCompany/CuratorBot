import { useState } from 'react';
import { Search, Sparkles, Send, Loader2, Trash2, Settings } from 'lucide-react';
import type { ContentItem, ProjectConfig, GlobalSettings, ContentStatus } from '../types';
import { AIService } from '../services/ai';
import { StorageService } from '../services/storage';
import { ContentCard } from './ContentCard';
import { DynamicIcon } from './IconPicker';

interface Props {
  project: ProjectConfig;
  items: ContentItem[];
  settings: GlobalSettings;
  onItemsChange: () => void;
  onEditProject: (project: ProjectConfig) => void;
  onMenuClick?: () => void;
}

type FilterStatus = 'ALL' | ContentStatus;

export function FeedView({ project, items, settings, onItemsChange, onEditProject, onMenuClick }: Props) {
  const [scanning, setScanning] = useState(false);
  const [enrichingAll, setEnrichingAll] = useState(false);
  const [broadcastingAll, setBroadcastingAll] = useState(false);
  const [filter, setFilter] = useState<FilterStatus>('ALL');

  const filteredItems = filter === 'ALL' ? items : items.filter((i) => i.status === filter);
  const counts = {
    ALL: items.length,
    RAW: items.filter((i) => i.status === 'RAW').length,
    PENDING: items.filter((i) => i.status === 'PENDING').length,
    APPROVED: items.filter((i) => i.status === 'APPROVED').length,
  };

  function buildDiscoveryPrompt(): string {
    const base = project.prompts.discovery;
    const sourcesStr = project.sources.length > 0
      ? `\n\nPreferred sources to search: ${project.sources.map((s) => s.url ? `${s.name} (${s.url})` : s.name).join(', ')}.`
      : '';
    return `Find exactly ${project.scanCount} results. ${base}${sourcesStr}`;
  }

  async function handleScan() {
    if (!settings.geminiKey && !settings.apiKey && settings.aiProvider !== 'ollama') { alert('Please set your Gemini API key (for live search) or AI provider key in Settings first.'); return; }
    setScanning(true);
    try {
      const discovered = await AIService.discover(settings, buildDiscoveryPrompt(), project.id);
      StorageService.saveItems(discovered);
      onItemsChange();
    } catch (err) { alert('Scan failed: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setScanning(false); }
  }

  async function handleEnrichAll() {
    if (!settings.apiKey && settings.aiProvider !== 'ollama') { alert('Please set your API key in Settings first.'); return; }
    const rawItems = items.filter((i) => i.status === 'RAW');
    if (rawItems.length === 0) { alert('No raw items to enrich.'); return; }
    setEnrichingAll(true);
    try {
      for (const item of rawItems) {
        const enriched = await AIService.enrich(settings, project.prompts.enrichment, item);
        StorageService.saveItem({ ...item, content_enriched: enriched, status: 'PENDING' });
      }
      onItemsChange();
    } catch (err) { alert('Enrich failed: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setEnrichingAll(false); }
  }

  async function handleBroadcastAll() {
    const pendingItems = items.filter((i) => i.status === 'PENDING' || i.status === 'APPROVED');
    if (pendingItems.length === 0) { alert('No enriched items to broadcast.'); return; }
    setBroadcastingAll(true);
    try {
      for (const item of pendingItems) {
        const message = item.content_enriched || item.summary_raw;
        if (project.telegramToken && project.telegramChatId) {
          await AIService.broadcast(project.telegramToken, project.telegramChatId, message);
        } else { console.log('[CuratorBot] Broadcast simulated:', message); }
        StorageService.saveItem({ ...item, status: 'APPROVED' });
      }
      onItemsChange();
      alert(!project.telegramToken || !project.telegramChatId
        ? 'Broadcast simulated (check console). Set Telegram credentials in workspace settings for real delivery.'
        : `${pendingItems.length} items sent to Telegram!`);
    } catch (err) { alert('Broadcast failed: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setBroadcastingAll(false); }
  }

  const FILTERS: { key: FilterStatus; label: string }[] = [
    { key: 'ALL', label: 'All Assets' }, // Renamed to match screenshot style "All Assets"
    { key: 'RAW', label: 'Raw' },
    { key: 'PENDING', label: 'Enriched' },
    { key: 'APPROVED', label: 'Approved' },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 h-dvh sm:h-screen overflow-hidden bg-surface-secondary transition-colors duration-200">
      {/* Header */}
      <header className="shrink-0 bg-surface-primary border-b border-border-secondary transition-colors duration-200">
        <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
              {onMenuClick && (
                <button
                  onClick={onMenuClick}
                  className="lg:hidden p-2 rounded-md hover:bg-surface-secondary text-text-primary border border-border-secondary shrink-0"
                  aria-label="Open menu"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                </button>
              )}
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-surface-secondary flex items-center justify-center border border-border-secondary shrink-0">
                <DynamicIcon name={project.icon} size={22} className="text-text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <h2
                    className="text-lg sm:text-2xl font-bold text-text-primary cursor-pointer hover:text-text-secondary transition-colors tracking-tight truncate"
                    onClick={() => onEditProject(project)}
                    title="Click to edit workspace"
                  >
                    {project.name}
                  </h2>
                  <button
                    onClick={() => onEditProject(project)}
                    className="p-1.5 rounded-md hover:bg-surface-secondary text-text-tertiary hover:text-text-primary transition-colors"
                    title="Workspace settings"
                  >
                    <Settings size={16} />
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  {project.sources.map((src, i) => (
                    <span key={i} className="text-[11px] px-2 py-0.5 rounded-md bg-surface-tertiary text-text-secondary font-medium border border-border-secondary">
                      {src.name}
                    </span>
                  ))}
                  {project.sources.length === 0 && (
                    <span className="text-xs text-text-tertiary italic">No sources configured</span>
                  )}
                </div>
              </div>
            </div>
            {items.length > 0 && (
              <button
                onClick={() => { if (confirm(`Clear all items in "${project.name}"?`)) { StorageService.clearItems(project.id); onItemsChange(); } }}
                className="flex items-center gap-2 px-3 py-1.5 text-xs text-text-secondary hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors font-medium border border-transparent hover:border-red-100 shrink-0"
              >
                <Trash2 size={14} className="shrink-0" /> <span className="hidden sm:inline">Clear Workspace</span>
              </button>
            )}
          </div>

          {/* Pipeline Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-6 sm:mt-8">
            <button
              onClick={handleScan}
              disabled={scanning}
              className="flex items-center gap-2 px-4 py-2 text-[13px] sm:text-[14px] font-bold bg-btn-primary-bg text-btn-primary-text hover:bg-btn-primary-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-all shadow-sm active:scale-95"
            >
              {scanning ? <Loader2 size={16} className="animate-spin shrink-0" /> : <Search size={16} className="shrink-0" />}
              {scanning ? 'Scanning...' : `Scan (${project.scanCount})`}
            </button>
            <button
              onClick={handleEnrichAll}
              disabled={enrichingAll || counts.RAW === 0}
              className="flex items-center gap-2 px-4 py-2 text-[13px] sm:text-[14px] font-semibold bg-surface-primary text-text-primary border border-border-primary hover:bg-surface-secondary disabled:opacity-40 disabled:cursor-not-allowed rounded-md transition-all shadow-sm"
            >
              {enrichingAll ? <Loader2 size={16} className="animate-spin shrink-0" /> : <Sparkles size={16} className="shrink-0" />}
              {enrichingAll ? 'Enriching...' : `Enrich (${counts.RAW})`}
            </button>
            <button
              onClick={handleBroadcastAll}
              disabled={broadcastingAll || counts.PENDING === 0}
              className="flex items-center gap-2 px-4 py-2 text-[13px] sm:text-[14px] font-semibold bg-surface-primary text-text-primary border border-border-primary hover:bg-surface-secondary disabled:opacity-40 disabled:cursor-not-allowed rounded-md transition-all shadow-sm"
            >
              {broadcastingAll ? <Loader2 size={16} className="animate-spin shrink-0" /> : <Send size={16} className="shrink-0" />}
              {broadcastingAll ? 'Sending...' : `Broadcast (${counts.PENDING})`}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1 sm:gap-2 px-4 sm:px-6 lg:px-8 pb-0 overflow-x-auto -mb-px">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-2 text-[12px] sm:text-[13px] font-bold transition-all shrink-0 rounded-md cursor-pointer ${filter === f.key
                  ? 'text-accent-blue-text bg-status-pending-bg'
                  : 'text-text-tertiary hover:text-text-primary hover:bg-surface-tertiary'
                }`}
            >
              {f.label}
              <span className={`text-[10px] ml-1.5 px-1.5 py-0.5 rounded-md font-bold ${f.key === 'RAW' ? 'bg-surface-tertiary text-text-secondary' :
                  f.key === 'PENDING' ? 'bg-accent-yellow text-accent-yellow-text' :
                    f.key === 'APPROVED' ? 'bg-accent-blue text-accent-blue-text' :
                      'bg-surface-tertiary text-text-primary'
                }`}>
                {counts[f.key]}
              </span>
            </button>
          ))}
        </div>
      </header>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-surface-secondary">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-lg bg-surface-primary border border-border-primary flex items-center justify-center mb-5 shadow-sm">
              <Search size={24} className="text-text-tertiary" />
            </div>
            <h3 className="text-base font-bold text-text-primary mb-1">
              {items.length === 0 ? 'No content yet' : 'No items match this filter'}
            </h3>
            <p className="text-sm text-text-tertiary max-w-xs leading-relaxed">
              {items.length === 0
                ? `Click "Scan" to discover content using the ${project.name} discovery prompt.`
                : 'Try selecting a different filter above.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4 max-w-4xl mx-auto w-full">
            {filteredItems.map((item) => (
              <ContentCard
                key={item.id}
                item={item}
                project={project}
                settings={settings}
                onUpdate={() => onItemsChange()}
                onDelete={(id) => { StorageService.deleteItem(id); onItemsChange(); }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
