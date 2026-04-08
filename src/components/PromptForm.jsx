import React, { useState, useEffect } from 'react';

export default function PromptForm({ onSubmit, initialData, onCancel }) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: '',
    category: 'writing',
  });

  // Populate form if we are editing an existing prompt
  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        tags: initialData.tags.join(', ')
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Process comma separated string to array
    const tagsArray = formData.tags
      .split(',')
      .map(tag => tag.trim().toLowerCase())
      .filter(Boolean);
      
    onSubmit({
      ...formData,
      tags: tagsArray,
      id: initialData?.id || Date.now().toString(),
      isFavorite: initialData?.isFavorite || false,
      usageCount: initialData?.usageCount || 0
    });
    
    // Clear form if it was a creation event
    if (!initialData) {
      setFormData({ title: '', content: '', tags: '', category: 'writing' });
    }
  };

  return (
    <form className="prompt-form" onSubmit={handleSubmit}>
      <h2>{initialData ? '✍️ Edit Prompt' : '✨ Add New Prompt'}</h2>
      <input 
        name="title" 
        value={formData.title} 
        onChange={handleChange} 
        placeholder="Prompt Title" 
        required 
      />
      <textarea 
        name="content" 
        value={formData.content} 
        onChange={handleChange} 
        placeholder="Enter your prompt here..." 
        required 
      />
      <input 
        name="tags" 
        value={formData.tags} 
        onChange={handleChange} 
        placeholder="Tags (comma separated)" 
      />
      <select name="category" value={formData.category} onChange={handleChange}>
        <option value="coding">Coding</option>
        <option value="writing">Writing</option>
        <option value="marketing">Marketing</option>
        <option value="productivity">Productivity</option>
        <option value="other">Other</option>
      </select>
      
      <div className="form-actions">
        <button type="submit" className="btn-submit">
          {initialData ? 'Update Prompt' : 'Save Prompt'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-cancel">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
