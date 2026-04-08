import React from 'react';

export default function TagFilter({ tags, selectedTag, onSelectTag }) {
  return (
    <div className="tag-filter">
      <button 
        className={`filter-btn ${selectedTag === 'all' ? 'active' : ''}`} 
        onClick={() => onSelectTag('all')}
      >
        All
      </button>
      <button 
        className={`filter-btn ${selectedTag === 'favorites' ? 'active' : ''}`} 
        onClick={() => onSelectTag('favorites')}
      >
        ★ Favorites
      </button>
      
      <div className="divider"></div>
      
      {tags.map(tag => (
        <button 
          key={tag} 
          className={`filter-btn ${selectedTag === tag ? 'active' : ''}`} 
          onClick={() => onSelectTag(tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
