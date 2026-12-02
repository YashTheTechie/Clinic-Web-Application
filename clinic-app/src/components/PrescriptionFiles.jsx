import React from 'react';

const styles = {
  title: { fontSize: '12px', color: '#1a6b4a', fontWeight: '600', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' },
  item: { display: 'flex', alignItems: 'center', gap: '12px', background: 'white', border: '1px solid #d4eddf', borderRadius: '10px', padding: '10px 12px', marginBottom: '8px', flexWrap: 'wrap' },
  thumb: { width: '56px', height: '56px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #eee' },
  pdfIcon: { width: '56px', height: '56px', borderRadius: '8px', background: '#fee2e2', color: '#991b1b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '13px', flexShrink: 0 },
  name: { fontSize: '14px', fontWeight: '600', color: '#1a1a1a', wordBreak: 'break-all' },
  size: { fontSize: '12px', color: '#999', marginTop: '2px' },
  openLink: { marginLeft: 'auto', padding: '6px 14px', background: '#f0faf5', color: '#1a6b4a', border: '1px solid #d4eddf', borderRadius: '8px', fontSize: '13px', fontWeight: '600', textDecoration: 'none', whiteSpace: 'nowrap' },
  removeBtn: { padding: '6px 14px', background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
};

const PrescriptionFiles = ({ files, onDelete }) => {
  if (!files || files.length === 0) return null;

  return (
    <div style={{ marginTop: '16px' }}>
      <div style={styles.title}>Attached Files ({files.length})</div>
      {files.map((f) => {
        const isImage = f.mimetype && f.mimetype.startsWith('image/');
        return (
          <div key={f._id} style={styles.item}>
            {isImage ? (
              <img src={f.url} alt={f.originalName} style={styles.thumb} />
            ) : (
              <div style={styles.pdfIcon}>PDF</div>
            )}
            <div>
              <div style={styles.name}>{f.originalName}</div>
              <div style={styles.size}>{Math.round((f.size || 0) / 1024)} KB</div>
            </div>
            <a href={f.url} target="_blank" rel="noreferrer" style={styles.openLink}>
              {isImage ? 'View' : 'Open PDF'}
            </a>
            {onDelete && (
              <button style={styles.removeBtn} onClick={() => onDelete(f._id)}>
                Remove
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default PrescriptionFiles;