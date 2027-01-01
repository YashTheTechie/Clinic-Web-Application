import React, { useState, useEffect } from 'react';
import './Contacts.css';

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const MailEmptyIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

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

  useEffect(() => {
    fetchContacts();
  }, []);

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

  const query = search.toLowerCase();
  const filtered = contacts
    .filter((c) => {
      const status = (c.status || 'unread').toLowerCase();
      if (tab === 'Unread') return status === 'unread';
      if (tab === 'Read') return status === 'read';
      if (tab === 'Replied') return status === 'replied';
      return true;
    })
    .filter((c) =>
      (c.name || '').toLowerCase().includes(query) ||
      (c.subject || '').toLowerCase().includes(query) ||
      (c.email || '').toLowerCase().includes(query)
    );

  return (
    <div className="cnt-wrapper fade-in-up">
      <div className="cnt-top-row">
        <h1 className="cnt-page-title">
          Contact Messages
          <span className="cnt-count-badge">{filtered.length}</span>
        </h1>
        <div className="cnt-search-wrap">
          <span className="cnt-search-icon"><SearchIcon /></span>
          <input
            className="cnt-search-input"
            type="text"
            placeholder="Search name, email or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="cnt-summary-row">
        {[
          { label: 'Total Messages', num: contacts.length, color: '#1a6b4a' },
          { label: 'Unread', num: contacts.filter((c) => c.status?.toLowerCase() === 'unread').length, color: '#f4a535' },
          { label: 'Replied', num: contacts.filter((c) => c.status?.toLowerCase() === 'replied').length, color: '#10b981' },
        ].map((s) => (
          <div
            key={s.label}
            className="cnt-summary-card"
            style={{ '--card-accent': s.color }}
          >
            <div className="cnt-summary-num">{s.num}</div>
            <div className="cnt-summary-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="cnt-tab-row">
        {['All', 'Unread', 'Read', 'Replied'].map((t) => (
          <button
            key={t}
            type="button"
            className={`cnt-tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="cnt-loading">Loading messages...</div>
      ) : (
        <div className="cnt-grid">
          {filtered.length === 0 ? (
            <div className="cnt-empty-state">
              <div className="cnt-empty-icon"><MailEmptyIcon /></div>
              <div className="cnt-empty-text">No messages found</div>
            </div>
          ) : (
            filtered.map((contact) => {
              const statusLower = (contact.status || 'unread').toLowerCase();
              return (
                <div
                  key={contact._id}
                  className={`cnt-card ${statusLower === 'unread' ? 'unread' : ''}`}
                >
                  <div className="cnt-card-top">
                    <div>
                      <div className="cnt-sender-name">{contact.name}</div>
                      <div className="cnt-sender-info">
                        {contact.email} · {contact.phone}
                      </div>
                    </div>
                    <span className={`cnt-badge ${statusLower}`}>
                      {contact.status || 'Unread'}
                    </span>
                  </div>

                  <div className="cnt-subject">{contact.subject}</div>
                  <div className="cnt-message">{contact.message}</div>
                  <div className="cnt-date">
                    Received:{' '}
                    {contact.createdAt
                      ? new Date(contact.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'N/A'}
                  </div>

                  <div className="cnt-btn-row">
                    <a
                      href={`mailto:${contact.email}?subject=Re: ${contact.subject}`}
                      className="cnt-reply-link"
                      onClick={() => handleMarkReplied(contact._id)}
                    >
                      Reply via Email
                    </a>
                    {statusLower === 'unread' && (
                      <button
                        type="button"
                        className="cnt-read-btn"
                        onClick={() => handleMarkRead(contact._id)}
                      >
                        Mark as Read
                      </button>
                    )}
                    {statusLower !== 'replied' && (
                      <button
                        type="button"
                        className="cnt-replied-btn"
                        onClick={() => handleMarkReplied(contact._id)}
                      >
                        Mark as Replied
                      </button>
                    )}
                    <button
                      type="button"
                      className="cnt-delete-btn"
                      onClick={() => handleDelete(contact._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default Contacts;