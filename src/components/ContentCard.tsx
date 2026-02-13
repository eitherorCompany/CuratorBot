import { useState } from 'react';
import { Sparkles, Send, ExternalLink, ChevronDown, ChevronUp, Check, Loader2, Trash2 } from 'lucide-react';
import type { ContentItem, ProjectConfig, GlobalSettings } from '../types';
import { AIService } from '../services/ai';
import { StorageService } from '../services/storage';

interface Props {
  item: ContentItem;
  project: ProjectConfig;
  settings: GlobalSettings;
  onUpdate: (item: ContentItem) => void;
  onDelete: (id: string) => void;
}

const STATUS_STYLES: Record<string, string> = {
  RAW: 'bg-surface-tertiary text-text-secondary',
  PENDING: 'bg-accent-yellow text-accent-yellow-text', // Vibrancy: Yellow for Enriched/Pending
  APPROVED: 'bg-accent-blue text-accent-blue-text', // Vibrancy: Blue for Approved/Broadcast
};

const STATUS_LABELS: Record<string, string> = { RAW: 'Raw', PENDING: 'Enriched', APPROVED: 'Approved' };

export function ContentCard({ item, project, settings, onUpdate, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [broadcasting, setBroadcasting] = useState(false);

  async function handleEnrich() {
    if (!settings.apiKey && settings.aiProvider !== 'ollama') { alert('Set your API key in Settings first.'); return; }
    setEnriching(true);
    try {
      const enriched = await AIService.enrich(settings, project.prompts.enrichment, item);
      const updated: ContentItem = { ...item, content_enriched: enriched, status: 'PENDING' };
      StorageService.saveItem(updated);
      onUpdate(updated);
    } catch (err) { alert('Enrichment failed: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setEnriching(false); }
  }

  async function handleBroadcast() {
    const message = item.content_enriched || item.summary_raw;
    setBroadcasting(true);
    try {
      if (project.telegramToken && project.telegramChatId) {
        await AIService.broadcast(project.telegramToken, project.telegramChatId, message);
        alert('Message sent to Telegram!');
      } else {
        console.log('[CuratorBot] Broadcast simulated:', message);
        alert('Broadcast simulated (check console).');
      }
      const updated: ContentItem = { ...item, status: 'APPROVED' };
      StorageService.saveItem(updated);
      onUpdate(updated);
    } catch (err) { alert('Broadcast failed: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setBroadcasting(false); }
  }

  return (
    <div className="bg-surface-primary rounded-lg border border-border-primary transition-all hover:shadow-md shadow-sm">
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${STATUS_STYLES[item.status]}`}>
                {STATUS_LABELS[item.status]}
              </span>
              <span className="text-[11px] text-text-tertiary font-medium bg-surface-tertiary px-2 py-0.5 rounded-md">{item.source}</span>
            </div>
            <h3 className="text-[15px] font-bold text-text-primary leading-snug mb-1">{item.title}</h3>
            {item.subtitle && <p className="text-[13px] text-text-secondary leading-relaxed opacity-90">{item.subtitle}</p>}
          </div>
          <div className="flex items-center gap-1 shrink-0 flex-shrink-0">
            {item.url && (
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-md hover:bg-surface-tertiary text-text-tertiary hover:text-text-primary transition-colors">
                <ExternalLink size={16} />
              </a>
            )}
            <button onClick={() => onDelete(item.id)} className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-500/10 text-text-tertiary hover:text-red-600 transition-colors">
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-border-secondary">
          {item.status === 'RAW' && (
            <button onClick={handleEnrich} disabled={enriching} className="flex items-center gap-2 px-3 py-2 text-xs font-bold bg-btn-primary-bg text-btn-primary-text hover:bg-btn-primary-hover disabled:opacity-50 rounded-md transition-colors shadow-sm">
              {enriching ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
              {enriching ? 'Enriching...' : 'Enrich Content'}
            </button>
          )}
          {(item.status === 'PENDING' || item.status === 'APPROVED') && (
            <button onClick={handleBroadcast} disabled={broadcasting} className="flex items-center gap-2 px-3 py-2 text-xs font-bold bg-surface-primary text-text-primary border border-border-primary hover:bg-surface-tertiary disabled:opacity-50 rounded-md transition-colors shadow-sm">
              {broadcasting ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
              {broadcasting ? 'Sending...' : 'Broadcast'}
            </button>
          )}
          {item.status === 'PENDING' && (
            <button
              onClick={() => { const updated = { ...item, status: 'APPROVED' as const }; StorageService.saveItem(updated); onUpdate(updated); }}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-status-approved-text bg-status-approved-bg hover:opacity-80 rounded-md transition-colors"
            >
              <Check size={12} /> Approve
            </button>
          )}
          <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-text-tertiary hover:text-text-primary hover:bg-surface-tertiary rounded-md transition-colors ml-auto">
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {expanded ? 'Less' : 'More Details'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="bg-surface-inset border-t border-border-secondary p-4 sm:p-5 rounded-b-lg space-y-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-tertiary font-bold mb-2">Raw Data Generator</p>
            <pre className="text-xs text-text-secondary bg-surface-primary rounded-md p-4 overflow-x-auto whitespace-pre-wrap break-words max-h-48 overflow-y-auto border border-border-primary shadow-sm font-mono">
              {item.summary_raw}
            </pre>
          </div>
          {item.content_enriched && (
            <div>
              <p className="text-[10px] uppercase tracking-wider text-text-tertiary font-bold mb-2">Enriched Output</p>
              <div className="text-sm text-text-primary bg-surface-primary rounded-md p-4 whitespace-pre-wrap max-h-80 overflow-y-auto rtl-text border border-border-primary shadow-sm leading-relaxed">
                {item.content_enriched}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
