import React, { useState, useEffect } from 'react';

const styles = {
  wrapper: { fontFamily: 'Plus Jakarta Sans, sans-serif' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' },
  pageTitle: { fontSize: '22px', fontWeight: '800', color: '#1a1a1a' },
  searchInput: { padding: '10px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', outline: 'none', fontFamily: 'inherit', width: '260px' },
  tabRow: { display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' },
  tab: (active) => ({ padding: '8px 20px', borderRadius: '99px', fontSize: '14px', fontWeight: '600', border: '1.5px solid', cursor: 'pointer', borderColor: active ? '#1a6b4a' : '#e0e0e0', background: active ? '#1a6b4a' : 'white', color: active ? 'white' : '#666', fontFamily: 'inherit' }),
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' },
  card: { background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', border: '1px solid #eee' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' },
  senderName: { fontSize: '16px', fontWeight: '700', color: '#1a1a1a' },
  senderInfo: { fontSize: '13px', color: '#999', marginTop: '2px' },
  badge: (status) => {
    const map = {
      unread: { color: '#92400e', bg: '#fef3c7' },
      read: { color: '#1e40af', bg: '#dbeafe' },
      replied: { color: '#065f46', bg: '#d1fae5' },
    };
    const c = map[status?.toLowerCase()] || map.unread;
    return { display: 'inline-block', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600', color: c.color, background: c.bg };
  },
  subject: { fontSize: '14px', fontWeight: '600', color: '#1a6b4a', marginBottom: '8px' },
  message: { fontSize: '14px', color: '#666', lineHeight: '1.7', marginBottom: '16px', background: '#f9fafb', padding: '12px', borderRadius: '8px' },
  date: { fontSize: '12px', color: '#bbb', marginBottom: '16px' },
  btnRow: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  readBtn: { padding: '7px 14px', background: '#dbeafe', color: '#1e40af', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  repliedBtn: { padding: '7px 14px', background: '#d1fae5', color: '#065f46', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  deleteBtn: { padding: '7px 14px', background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  replyLink: { padding: '7px 14px', background: '#f0faf5', color: '#1a6b4a', border: '1px solid #d4eddf', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', textDecoration: 'none', display: 'inline-block' },
  emptyState: { textAlign: 'center', padding: '60px 0', color: '#999', gridColumn: '1 / -1' },
  emptyIcon: { fontSize: '48px', marginBottom: '12px' },
  emptyText: { fontSize: '16px', fontWeight: '600', color: '#666' },
  countBadge: { background: '#f0faf5', color: '#1a6b4a', fontSize: '12px', fontWeight: '700', padding: '2px 8px', borderRadius: '99px', marginLeft: '6px' },
  summaryRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' },
  summaryCard: (color) => ({ background: 'white', borderRadius: '14px', padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', borderLeft: `4px solid ${color}` }),
  summaryNum: { fontSize: '28px', fontWeight: '800', color: '#1a1a1a' },
  summaryLabel: { fontSize: '13px', color: '#999', marginTop: '4px' },
};

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');

  const fetchContacts = async () => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/contacts/all`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      setContacts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchContacts(); }, []);

  const handleMarkRead = async (id) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
     await fetch(`${process.env.REACT_APP_API_URL}/api/contacts/${id}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      fetchContacts();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleMarkReplied = async (id) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      await fetch(`${process.env.REACT_APP_API_URL}/api/contacts/${id}/replied`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      fetchContacts();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      const adminToken = localStorage.getItem('adminToken');
      await fetch(`${process.env.REACT_APP_API_URL}/api/contacts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      fetchContacts();
    } catch (err) {
      alert('Failed to delete message');
    }
  };

  const filtered = contacts
    .filter((c) => {
      const status = c.status?.toLowerCase();
      if (tab === 'Unread') return status === 'unread';
      if (tab === 'Read') return status === 'read';
      if (tab === 'Replied') return status === 'replied';
      return true;
    })
    .filter((c) =>
      (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.subject || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div style={styles.wrapper}>
      <div style={styles.topRow}>
        <h1 style={styles.pageTitle}>
          Contact Messages
          <span style={styles.countBadge}>{filtered.length}</span>
        </h1>
        <input
          style={styles.searchInput}
          type="text"
          placeholder="Search name, email or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={styles.summaryRow}>
        {[
          { label: 'Total Messages', num: contacts.length, color: '#1a6b4a' },
          { label: 'Unread', num: contacts.filter((c) => c.status?.toLowerCase() === 'unread').length, color: '#f4a535' },
          { label: 'Replied', num: contacts.filter((c) => c.status?.toLowerCase() === 'replied').length, color: '#10b981' },
        ].map((s) => (
          <div key={s.label} style={styles.summaryCard(s.color)}>
            <div style={styles.summaryNum}>{s.num}</div>
            <div style={styles.summaryLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={styles.tabRow}>
        {['All', 'Unread', 'Read', 'Replied'].map((t) => (
          <button key={t} style={styles.tab(tab === t)} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
          Loading messages...
        </div>
      ) : (
        <div style={styles.grid}>
          {filtered.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>📭</div>
              <div style={styles.emptyText}>No messages found</div>
            </div>
          ) : (
            filtered.map((contact) => (
              <div
                key={contact._id}
                style={{
                  ...styles.card,
                  borderTop: contact.status?.toLowerCase() === 'unread' ? '3px solid #f4a535' : '1px solid #eee',
                }}
              >
                <div style={styles.cardTop}>
                  <div>
                    <div style={styles.senderName}>{contact.name}</div>
                    <div style={styles.senderInfo}>
                      {contact.email} · {contact.phone}
                    </div>
                  </div>
                  <span style={styles.badge(contact.status)}>{contact.status}</span>
                </div>

                <div style={styles.subject}>{contact.subject}</div>
                <div style={styles.message}>{contact.message}</div>
                <div style={styles.date}>
                  Received:{' '}
                  {new Date(contact.createdAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>

                <div style={styles.btnRow}>
                  <a
                    href={`mailto:${contact.email}?subject=Re: ${contact.subject}`}
                    style={styles.replyLink}
                    onClick={() => handleMarkReplied(contact._id)}
                  >
                    Reply via Email
                  </a>
                  {contact.status?.toLowerCase() === 'unread' && (
                    <button
                      style={styles.readBtn}
                      onClick={() => handleMarkRead(contact._id)}
                    >
                      Mark as Read
                    </button>
                  )}
                  {contact.status?.toLowerCase() !== 'replied' && (
                    <button
                      style={styles.repliedBtn}
                      onClick={() => handleMarkReplied(contact._id)}
                    >
                      Mark as Replied
                    </button>
                  )}
                  <button
                    style={styles.deleteBtn}
                    onClick={() => handleDelete(contact._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Contacts;