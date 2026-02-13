import { useState, useEffect, useCallback } from 'react';
import { Bot } from 'lucide-react';
import type { ProjectConfig, GlobalSettings, ContentItem } from './types';
import { StorageService } from './services/storage';
import { useTheme } from './hooks/useTheme';
import { Sidebar } from './components/Sidebar';
import { FeedView } from './components/FeedView';
import { SettingsModal } from './components/SettingsModal';
import { WorkspaceModal } from './components/WorkspaceModal';

function App() {
  const { theme, toggleTheme } = useTheme();
  const [projects, setProjects] = useState<ProjectConfig[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settings, setSettings] = useState<GlobalSettings>({ aiProvider: 'openai', apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o', geminiKey: '' });
  const [items, setItems] = useState<ContentItem[]>([]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectConfig | null>(null);

  useEffect(() => {
    const loadedProjects = StorageService.getProjects();
    const loadedSettings = StorageService.getSettings();
    setProjects(loadedProjects);
    setSettings(loadedSettings);
    if (loadedProjects.length > 0) setActiveProjectId(loadedProjects[0].id);
  }, []);

  useEffect(() => {
    setItems(activeProjectId ? StorageService.getItems(activeProjectId) : []);
  }, [activeProjectId]);

  const refreshItems = useCallback(() => {
    if (activeProjectId) setItems(StorageService.getItems(activeProjectId));
  }, [activeProjectId]);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;

  function handleSaveProject(project: ProjectConfig) {
    StorageService.saveProject(project);
    const updated = StorageService.getProjects();
    setProjects(updated);
    if (!activeProjectId || !updated.find((p) => p.id === activeProjectId)) setActiveProjectId(project.id);
  }

  function handleDeleteProject(id: string) {
    StorageService.deleteProject(id);
    const updated = StorageService.getProjects();
    setProjects(updated);
    if (activeProjectId === id) setActiveProjectId(updated.length > 0 ? updated[0].id : null);
    refreshItems();
  }

  const handleSelectProject = (id: string) => {
    setActiveProjectId(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-dvh sm:min-h-screen flex bg-surface-secondary">
      <Sidebar
        projects={projects}
        activeId={activeProjectId}
        onSelect={handleSelectProject}
        onNewProject={() => { setEditingProject(null); setWorkspaceModalOpen(true); }}
        onEditProject={(p) => { setEditingProject(p); setWorkspaceModalOpen(true); }}
        onOpenSettings={() => setSettingsOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {activeProject ? (
        <FeedView
          key={activeProject.id}
          project={activeProject}
          items={items}
          settings={settings}
          onItemsChange={refreshItems}
          onEditProject={(p) => { setEditingProject(p); setWorkspaceModalOpen(true); }}
          onMenuClick={() => setSidebarOpen(true)}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center bg-surface-secondary p-4 min-h-0 w-full">
          <div className="flex lg:hidden fixed z-40" style={{ top: 'max(1rem, env(safe-area-inset-top))', left: 'max(1rem, env(safe-area-inset-left))' }}>
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-md bg-surface-primary border border-border-primary hover:bg-surface-tertiary text-text-primary transition-colors shadow-sm"
              aria-label="Open menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
          <div className="bg-surface-primary border border-border-primary rounded-lg p-6 sm:p-10 max-w-md w-full shadow-sm flex flex-col items-center mx-4">
            <div className="w-16 h-16 rounded-lg bg-surface-secondary border border-border-secondary flex items-center justify-center mb-6">
              <Bot size={32} className="text-text-primary" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary mb-2">Welcome to CuratorBot</h2>
            <p className="text-sm text-text-secondary mb-8 leading-relaxed max-w-xs mx-auto">
              Your universal content engine. Create a workspace to start scanning, enriching, and broadcasting content.
            </p>
            <button
              onClick={() => { setEditingProject(null); setWorkspaceModalOpen(true); }}
              className="w-full px-4 py-2 text-sm font-bold bg-btn-primary-bg text-btn-primary-text hover:bg-btn-primary-hover rounded-md transition-colors shadow-sm"
            >
              Create Your First Workspace
            </button>
          </div>
        </div>
      )}

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} onSave={setSettings} />
      <WorkspaceModal
        open={workspaceModalOpen}
        project={editingProject}
        onClose={() => { setWorkspaceModalOpen(false); setEditingProject(null); }}
        onSave={handleSaveProject}
        onDelete={handleDeleteProject}
      />
    </div>
  );
}

export default App;
