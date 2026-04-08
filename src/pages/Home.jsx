import React, { useState, useMemo } from 'react';
import PromptCard from '../components/PromptCard';
import PromptForm from '../components/PromptForm';
import SearchBar from '../components/SearchBar';
import TagFilter from '../components/TagFilter';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useDebounce } from '../hooks/useDebounce';

export default function Home() {
  const [prompts, setPrompts] = useLocalStorage('ai-prompts', []);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [selectedTag, setSelectedTag] = useState('all');
  const [editingPrompt, setEditingPrompt] = useState(null);
  const [darkMode, setDarkMode] = useLocalStorage('dark-mode', false);

  const handleAddOrUpdate = (promptData) => {
    if (editingPrompt) {
      setPrompts(prompts.map(p => p.id === promptData.id ? promptData : p));
      setEditingPrompt(null);
    } else {
      setPrompts([promptData, ...prompts]);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this prompt?")) {
      setPrompts(prompts.filter(p => p.id !== id));
    }
  };

  const handleToggleFavorite = (id) => {
    setPrompts(prompts.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
  };

  // Tracks usage natively alongside handling the clipboard API
  const handleCopy = (id) => {
    setPrompts(prompts.map(p => p.id === id ? { ...p, usageCount: (p.usageCount || 0) + 1 } : p));
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(prompts, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "prompts_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const importedPrompts = JSON.parse(event.target.result);
          if (Array.isArray(importedPrompts)) {
             setPrompts(importedPrompts);
          }
        } catch (error) {
          alert('Invalid JSON file format');
        }
      };
      reader.readAsText(file);
    }
  };

  // Consolidate unique categories and tags for the filtering interface, avoiding unnecessary recalculation 
  const allTags = useMemo(() => {
    const tags = new Set();
    prompts.forEach(p => {
      tags.add(p.category);
      p.tags.forEach(t => tags.add(t));
    });
    return Array.from(tags).sort();
  }, [prompts]);

  const filteredPrompts = useMemo(() => {
    return prompts.filter(prompt => {
      // 1. Tag or Category Filter
      if (selectedTag === 'favorites' && !prompt.isFavorite) return false;
      if (selectedTag !== 'all' && selectedTag !== 'favorites') {
        if (prompt.category !== selectedTag && !prompt.tags.includes(selectedTag)) return false;
      }
      
      // 2. Search Text Filter (applying the debounced hook)
      if (debouncedSearch) {
        const lowerSearch = debouncedSearch.toLowerCase();
        const matchTitle = prompt.title.toLowerCase().includes(lowerSearch);
        const matchContent = prompt.content.toLowerCase().includes(lowerSearch);
        const matchTags = prompt.tags.some(t => t.toLowerCase().includes(lowerSearch));
        if (!matchTitle && !matchContent && !matchTags) return false;
      }
      return true;
    });
  }, [prompts, selectedTag, debouncedSearch]);

  return (
    <div className={`app-container ${darkMode ? 'dark' : 'light'}`}>
      <header className="app-header">
        <h1>🚀 AI Prompt Organizer</h1>
        <div className="header-actions">
          <button onClick={() => setDarkMode(!darkMode)} className="btn-toggle">
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
          <button onClick={handleExport} className="btn-export">Export</button>
          <label className="btn-import">
            Import <input type="file" accept=".json" onChange={handleImport} hidden />
          </label>
        </div>
      </header>

      <main className="app-main">
        <aside className="sidebar">
          <PromptForm 
            onSubmit={handleAddOrUpdate} 
            initialData={editingPrompt} 
            onCancel={editingPrompt ? () => setEditingPrompt(null) : null}
          />
        </aside>

        <section className="content">
          <SearchBar value={searchTerm} onChange={setSearchTerm} />
          <TagFilter tags={allTags} selectedTag={selectedTag} onSelectTag={setSelectedTag} />
          
          <div className="prompt-grid">
            {filteredPrompts.length > 0 ? (
              filteredPrompts.map(prompt => (
                <PromptCard 
                  key={prompt.id} 
                  prompt={prompt} 
                  onEdit={setEditingPrompt}
                  onDelete={handleDelete}
                  onToggleFavorite={handleToggleFavorite}
                  onCopy={handleCopy}
                />
              ))
            ) : (
              <div className="empty-state">
                <p>No prompts found. Adjust search/filters or add a new one!</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
