import React from 'react';
import './PrescriptionFiles.css';

const ExternalIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const PrescriptionFiles = ({ files, onDelete }) => {
  if (!files || files.length === 0) return null;

  return (
    <div className="pf-wrapper">
      <div className="pf-title">Attached Files ({files.length})</div>
      <div className="pf-list">
        {files.map((f) => {
          const isImage = f.mimetype && f.mimetype.startsWith('image/');
          const sizeKb = Math.max(1, Math.round((f.size || 0) / 1024));

          return (
            <div key={f._id} className="pf-item">
              {isImage ? (
                <img src={f.url} alt={f.originalName} className="pf-thumb" loading="lazy" />
              ) : (
                <div className="pf-pdf-icon">PDF</div>
              )}

              <div className="pf-meta">
                <div className="pf-name">{f.originalName}</div>
                <div className="pf-size">{sizeKb} KB</div>
              </div>

              <div className="pf-actions">
                <a
                  href={f.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pf-open-link"
                >
                  <span>{isImage ? 'View' : 'Open PDF'}</span>
                  <ExternalIcon />
                </a>
                {onDelete && (
                  <button
                    type="button"
                    className="pf-remove-btn"
                    onClick={() => onDelete(f._id)}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PrescriptionFiles;