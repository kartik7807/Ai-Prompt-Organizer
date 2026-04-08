import React from 'react';

export default function PromptCard({ prompt, onEdit, onDelete, onToggleFavorite, onCopy }) {
  const { id, title, content, tags, category, isFavorite, usageCount = 0 } = prompt;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    onCopy(id);
  };

  return (
    <div className="prompt-card">
      <div className="card-header">
        <h3>{title}</h3>
        <button 
          onClick={() => onToggleFavorite(id)} 
          className={isFavorite ? 'star active' : 'star'}
          aria-label={isFavorite ? "Unfavorite" : "Favorite"}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      </div>
      <div className="card-category">{category}</div>
      <p className="card-content">{content}</p>
      
      <div className="card-tags">
        {tags.map((tag, index) => (
          <span key={index} className="tag-chip">{tag}</span>
        ))}
      </div>
      
      <div className="card-actions">
        <button onClick={handleCopy} className="btn-copy">
          Copy ({usageCount})
        </button>
        <button onClick={() => onEdit(prompt)} className="btn-edit">Edit</button>
        <button onClick={() => onDelete(id)} className="btn-delete">Delete</button>
      </div>
    </div>
  );
}
