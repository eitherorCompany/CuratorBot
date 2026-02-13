import { Plus, Settings, Bot, Sun, Moon } from 'lucide-react';
import type { ProjectConfig } from '../types';
import type { Theme } from '../hooks/useTheme';
import { DynamicIcon } from './IconPicker';

interface Props {
  projects: ProjectConfig[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewProject: () => void;
  onEditProject: (project: ProjectConfig) => void;
  onOpenSettings: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Sidebar({
  projects, activeId, onSelect, onNewProject, onEditProject, onOpenSettings, theme, onToggleTheme,
}: Props) {
  return (
    <aside className="w-[260px] h-screen flex flex-col bg-sidebar-bg border-r border-sidebar-border shrink-0 transition-colors duration-200">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="w-8 h-8 rounded-xl bg-btn-primary-bg flex items-center justify-center shadow-sm">
          <Bot size={18} className="text-btn-primary-text" />
        </div>
        <h1 className="text-[16px] font-bold text-text-primary tracking-tight">CuratorBot</h1>
      </div>

      {/* Workspace List */}
      <div className="flex-1 overflow-y-auto px-4 sidebar-scroll">
        <div className="flex items-center justify-between px-2 mb-3">
          <span className="text-[11px] uppercase tracking-wider text-text-tertiary font-bold">Workspaces</span>
          <button
            onClick={onNewProject}
            className="p-1.5 rounded-lg hover:bg-sidebar-hover text-text-tertiary hover:text-text-primary transition-colors"
            title="New Workspace"
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="space-y-1">
          {projects.map((p) => {
            const isActive = activeId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelect(p.id)}
                onDoubleClick={() => onEditProject(p)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all group ${isActive
                    ? 'bg-status-pending-bg text-status-pending-text shadow-sm ring-1 ring-status-pending-text/10'
                    : 'text-text-secondary hover:bg-sidebar-hover hover:text-text-primary'
                  }`}
              >
                <div className={`shrink-0 ${isActive ? 'text-status-pending-text' : 'text-text-tertiary group-hover:text-text-primary'}`}>
                  <DynamicIcon name={p.icon} size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[14px] font-bold truncate block leading-tight">
                    {p.name}
                  </span>
                  <span className={`text-[11px] block mt-0.5 ${isActive ? 'text-status-pending-text/80' : 'text-text-tertiary'}`}>
                    {p.scanCount} scans
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-10 px-4 border-2 border-dashed border-sidebar-border rounded-xl mt-2">
            <p className="text-xs text-text-tertiary">No workspaces yet</p>
            <button onClick={onNewProject} className="text-xs font-semibold text-text-primary mt-2 hover:underline">Create one</button>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="p-4 space-y-1">
        <button
          onClick={onToggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-sidebar-hover transition-colors"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          <span className="text-[13px] font-medium">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
        <button
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-sidebar-hover transition-colors"
        >
          <Settings size={16} />
          <span className="text-[13px] font-medium">Settings</span>
        </button>
      </div>
    </aside>
  );
}
