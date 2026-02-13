import { useState, useEffect } from 'react';
import { X, Plus, Pencil, Trash2, Check, Hash, Send, Eye, EyeOff, Settings, Link } from 'lucide-react';
import type { ProjectConfig } from '../types';
import { IconPicker } from './IconPicker';

interface Props {
  open: boolean;
  project: ProjectConfig | null;
  onClose: () => void;
  onSave: (project: ProjectConfig) => void;
  onDelete?: (id: string) => void;
}

function emptyProject(): ProjectConfig {
  return { id: crypto.randomUUID(), name: '', icon: 'feather', sources: [], scanCount: 5, telegramChatId: '', telegramToken: '', prompts: { discovery: '', enrichment: '' } };
}

const inputClass = 'w-full bg-surface-tertiary border border-border-primary rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-text-primary focus:border-transparent transition-all';
const textareaClass = inputClass + ' resize-none';

export function WorkspaceModal({ open, project, onClose, onSave, onDelete }: Props) {
  const [form, setForm] = useState<ProjectConfig>(emptyProject());
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingUrl, setEditingUrl] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'settings'>('general');
  const isEdit = !!project;

  useEffect(() => {
    if (open) {
      setForm(project ? { ...project, sources: [...project.sources] } : emptyProject());
      setNewSourceName('');
      setNewSourceUrl('');
      setEditingIdx(null);
      setEditingName('');
      setEditingUrl('');
      setShowToken(false);
      setActiveTab('general');
    }
  }, [open, project]);

  if (!open) return null;

  function handleSave() { if (!form.name.trim()) return; onSave(form); onClose(); }

  function addSource() {
    const name = newSourceName.trim();
    if (!name) return;
    const url = newSourceUrl.trim();
    if (form.sources.some((s) => s.name === name)) return;
    setForm({ ...form, sources: [...form.sources, { name, url }] });
    setNewSourceName('');
    setNewSourceUrl('');
  }

  function removeSource(i: number) {
    setForm({ ...form, sources: form.sources.filter((_, j) => j !== i) });
    if (editingIdx === i) { setEditingIdx(null); setEditingName(''); setEditingUrl(''); }
  }

  function confirmEditSource() {
    if (editingIdx === null) return;
    const name = editingName.trim();
    if (!name) return;
    const url = editingUrl.trim();
    const s = [...form.sources];
    s[editingIdx] = { name, url };
    setForm({ ...form, sources: s });
    setEditingIdx(null);
    setEditingName('');
    setEditingUrl('');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-surface-primary rounded-t-lg sm:rounded-lg w-full max-w-2xl max-h-[90dvh] sm:max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-border-primary">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-border-secondary shrink-0">
          <h2 className="text-xl font-bold text-text-primary">{isEdit ? 'Edit Workspace' : 'New Workspace'}</h2>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-surface-tertiary text-text-tertiary hover:text-text-primary transition-colors"><X size={20} /></button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 px-4 sm:px-6 pt-4 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('general')}
            className={`px-3 py-2 text-sm font-bold rounded-md transition-colors ${activeTab === 'general' ? 'bg-btn-primary-bg text-btn-primary-text' : 'text-text-tertiary hover:text-text-primary hover:bg-surface-tertiary'}`}
          >
            General
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-bold rounded-md transition-colors ${activeTab === 'settings' ? 'bg-btn-primary-bg text-btn-primary-text' : 'text-text-tertiary hover:text-text-primary hover:bg-surface-tertiary'}`}
          >
            <Settings size={14} /> Settings
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto overscroll-contain">
          {activeTab === 'general' && (
            <>
              {/* Name + Icon */}
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4">
                <div>
                  <label className="text-sm font-bold text-text-secondary mb-2 block">Workspace Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Montreal Culture" className={inputClass} />
                </div>
                <div>
                  <label className="text-sm font-bold text-text-secondary mb-2 block">Icon</label>
                  <IconPicker value={form.icon} onChange={(icon) => setForm({ ...form, icon })} />
                </div>
              </div>

              {/* Scan Count */}
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-text-secondary mb-2">
                  <Hash size={14} /> Items per Scan
                </label>
                <div className="flex items-center gap-3">
                  <input type="range" min={1} max={20} value={form.scanCount} onChange={(e) => setForm({ ...form, scanCount: Number(e.target.value) })} className="flex-1 accent-text-primary h-2 bg-surface-tertiary rounded-lg appearance-none cursor-pointer" />
                  <input type="number" min={1} max={20} value={form.scanCount} onChange={(e) => { const v = Math.min(20, Math.max(1, Number(e.target.value) || 1)); setForm({ ...form, scanCount: v }); }} className="w-16 bg-surface-tertiary border border-border-primary rounded-md px-3 py-2 text-sm text-center text-text-primary focus:outline-none focus:ring-2 focus:ring-text-primary transition-all font-bold" />
                </div>
                <p className="text-[11px] text-text-tertiary mt-2">Number of results to discover per scan (1-20)</p>
              </div>

              {/* Sources */}
              <div>
                <label className="text-sm font-bold text-text-secondary mb-2 block">Sources</label>
                {form.sources.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {form.sources.map((src, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-surface-tertiary border border-border-secondary rounded-md px-3 py-2 group">
                        {editingIdx === idx ? (
                          <>
                            <div className="flex-1 flex flex-col gap-1.5">
                              <input autoFocus type="text" value={editingName} onChange={(e) => setEditingName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') confirmEditSource(); if (e.key === 'Escape') { setEditingIdx(null); setEditingName(''); setEditingUrl(''); } }} placeholder="Source name" className="bg-transparent text-sm text-text-primary focus:outline-none font-medium" />
                              <div className="flex items-center gap-1.5">
                                <Link size={12} className="text-text-tertiary shrink-0" />
                                <input type="text" value={editingUrl} onChange={(e) => setEditingUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') confirmEditSource(); if (e.key === 'Escape') { setEditingIdx(null); setEditingName(''); setEditingUrl(''); } }} placeholder="https://..." className="bg-transparent text-xs text-text-tertiary focus:outline-none flex-1" />
                              </div>
                            </div>
                            <button onClick={confirmEditSource} className="p-1.5 rounded-md hover:bg-emerald-100 text-emerald-600 transition-colors"><Check size={16} /></button>
                            <button onClick={() => { setEditingIdx(null); setEditingName(''); setEditingUrl(''); }} className="p-1.5 rounded-md hover:bg-surface-tertiary text-text-tertiary transition-colors"><X size={16} /></button>
                          </>
                        ) : (
                          <>
                            <div className="flex-1 min-w-0">
                              <span className="text-sm text-text-primary font-medium truncate block">{src.name}</span>
                              {src.url && (
                                <span className="flex items-center gap-1 text-[11px] text-text-tertiary truncate mt-0.5">
                                  <Link size={10} className="shrink-0" /> {src.url}
                                </span>
                              )}
                            </div>
                            <button onClick={() => { setEditingIdx(idx); setEditingName(form.sources[idx].name); setEditingUrl(form.sources[idx].url); }} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-tertiary hover:text-text-primary opacity-0 group-hover:opacity-100 transition-all"><Pencil size={14} /></button>
                            <button onClick={() => removeSource(idx)} className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-500/10 text-text-tertiary hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <div className="space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input type="text" value={newSourceName} onChange={(e) => setNewSourceName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSource(); } }} placeholder="Source name (e.g., Kijiji, MTL Blog)..." className={inputClass} />
                    <button type="button" onClick={addSource} disabled={!newSourceName.trim()} className="flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-bold bg-btn-primary-bg text-btn-primary-text hover:bg-btn-primary-hover disabled:opacity-30 rounded-md transition-colors shrink-0">
                      <Plus size={16} /> Add
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link size={14} className="text-text-tertiary shrink-0 ml-1" />
                    <input type="text" value={newSourceUrl} onChange={(e) => setNewSourceUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSource(); } }} placeholder="URL (optional, e.g., https://kijiji.ca)..." className={inputClass} />
                  </div>
                </div>
                {form.sources.length === 0 && <p className="text-[11px] text-text-tertiary mt-2 italic">Add at least one source to help guide discovery.</p>}
              </div>

              {/* Discovery Prompt */}
              <div>
                <label className="text-sm font-bold text-text-secondary mb-2 block">Discovery Prompt</label>
                <textarea value={form.prompts.discovery} onChange={(e) => setForm({ ...form, prompts: { ...form.prompts, discovery: e.target.value } })} placeholder="Describe what to search for..." rows={4} className={textareaClass} />
                <p className="text-[11px] text-text-tertiary mt-2">Tip: The scan count ({form.scanCount}) and sources will be injected automatically when scanning.</p>
              </div>

              {/* Enrichment Prompt */}
              <div>
                <label className="text-sm font-bold text-text-secondary mb-2 block">Enrichment Prompt</label>
                <textarea value={form.prompts.enrichment} onChange={(e) => setForm({ ...form, prompts: { ...form.prompts, enrichment: e.target.value } })} placeholder="Describe the AI persona and transformation..." rows={4} className={textareaClass} />
              </div>
            </>
          )}

          {activeTab === 'settings' && (
            <>
              {/* Telegram Bot Token */}
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-text-secondary mb-2">
                  <Send size={14} /> Telegram Bot Token
                </label>
                <div className="relative">
                  <input type={showToken ? 'text' : 'password'} value={form.telegramToken} onChange={(e) => setForm({ ...form, telegramToken: e.target.value })} placeholder="123456:ABC-DEF..." className={inputClass + ' pr-11'} />
                  <button type="button" onClick={() => setShowToken(!showToken)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary p-1">
                    {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <p className="text-[11px] text-text-tertiary mt-2">Each workspace uses its own Telegram bot for broadcasting.</p>
              </div>

              {/* Telegram Chat ID */}
              <div>
                <label className="text-sm font-bold text-text-secondary mb-2 block">Telegram Chat ID</label>
                <input type="text" value={form.telegramChatId} onChange={(e) => setForm({ ...form, telegramChatId: e.target.value })} placeholder="e.g., -1001234567890" className={inputClass} />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 sm:py-5 border-t border-border-secondary shrink-0 bg-surface-primary safe-area-pb">
          <div>
            {isEdit && onDelete && (
              <button onClick={() => { onDelete(form.id); onClose(); }} className="px-4 py-2 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md font-bold transition-colors">Delete Workspace</button>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-4 py-2 text-sm rounded-md hover:bg-surface-tertiary text-text-secondary font-bold transition-colors">Cancel</button>
            <button onClick={handleSave} disabled={!form.name.trim()} className="px-4 py-2 text-sm bg-btn-primary-bg text-btn-primary-text hover:bg-btn-primary-hover disabled:opacity-40 rounded-md font-bold transition-colors shadow-sm">{isEdit ? 'Save Changes' : 'Create Workspace'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
