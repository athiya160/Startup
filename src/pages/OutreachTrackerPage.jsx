import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { OUTREACH_STATUSES } from '../utils/storage.js';

const STATUS_BADGE = {
  Draft: 'badge-slate',
  'Ready to review': 'badge-blue',
  'Test sent': 'badge-purple',
  Replied: 'badge-green',
  'Follow-up needed': 'badge-amber',
  Archived: 'badge-red',
};

export default function OutreachTrackerPage() {
  const { startups, outreach, saveOutreach, changeOutreachStatus, removeOutreach } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [newStartupId, setNewStartupId] = useState(startups[0]?.id || '');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return outreach.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return [item.startupName, item.founderName, item.subject, item.notes, item.status]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [outreach, search, statusFilter]);

  const handleAddRecord = (e) => {
    e.preventDefault();
    const startup = startups.find((s) => s.id === newStartupId);
    if (!startup) return;
    saveOutreach({
      startupId: startup.id,
      startupName: startup.name,
      founderName: startup.founderName,
      status: 'Draft',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Outreach Tracker</h1>
          <p>
            Track draft readiness, self-test previews, follow-ups, and responses locally in{' '}
            <code>localStorage</code>.
          </p>
        </div>

        <form onSubmit={handleAddRecord} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 195 }}
            aria-label="Select startup to track"
            value={newStartupId}
            onChange={(e) => setNewStartupId(e.target.value)}
          >
            {startups.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.founderName})
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">
            <Plus size={15} /> Add to Tracker
          </button>
        </form>
      </div>

      {/* Visual Pipeline Strip */}
      <div className="pipeline-strip" aria-label="Outreach pipeline summary">
        {OUTREACH_STATUSES.map((status) => {
          const count = outreach.filter((r) => r.status === status).length;
          const isActive = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              className={`pipeline-pill ${isActive ? 'active' : ''}`}
              onClick={() => setStatusFilter(isActive ? 'All' : status)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                <span className={`badge ${STATUS_BADGE[status] || 'badge-slate'}`}>{status}</span>
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--ink-900)', marginTop: '0.45rem' }}>
                {count}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="input"
              aria-label="Search outreach records"
              placeholder="Search by startup, founder, subject, or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 195 }}
            aria-label="Filter by outreach status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses ({outreach.length})</option>
            {OUTREACH_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status} ({outreach.filter((r) => r.status === status).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No outreach records yet</h3>
          <p>
            Save an email draft in the Email Generator or add a startup above to begin tracking your
            outreach pipeline.
          </p>
          <Link to="/emails" className="btn btn-primary">
            <Mail size={15} /> Go to Email Generator
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Startup &amp; Founder</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Dates</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((record) => (
                  <tr key={record.id}>
                    <td style={{ minWidth: 185 }}>
                      <div style={{ fontWeight: 600 }}>
                        <Link to={`/startups/${record.startupId}`}>{record.startupName}</Link>
                      </div>
                      <div style={{ fontSize: '0.81rem', color: 'var(--ink-600)' }}>
                        {record.founderName}
                      </div>
                      {record.subject && (
                        <div
                          style={{
                            fontSize: '0.76rem',
                            color: 'var(--ink-500)',
                            marginTop: '0.25rem',
                          }}
                        >
                          Subject: {record.subject}
                        </div>
                      )}
                    </td>

                    <td style={{ minWidth: 195 }}>
                      <div style={{ marginBottom: '0.4rem' }}>
                        <span className={`badge ${STATUS_BADGE[record.status] || 'badge-slate'}`}>
                          {record.status}
                        </span>
                      </div>
                      <select
                        className="select"
                        aria-label={`Status for ${record.startupName}`}
                        value={record.status}
                        onChange={(e) =>
                          changeOutreachStatus(record.id, e.target.value, record.startupName)
                        }
                      >
                        {OUTREACH_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td style={{ minWidth: 230 }}>
                      <textarea
                        className="textarea"
                        rows={2}
                        aria-label={`Notes for ${record.startupName}`}
                        placeholder="Add research notes, application link, or next step..."
                        value={record.notes}
                        onChange={(e) =>
                          saveOutreach({
                            ...record,
                            notes: e.target.value,
                          })
                        }
                        style={{ minHeight: 62, fontSize: '0.83rem' }}
                      />
                    </td>

                    <td style={{ minWidth: 165 }}>
                      <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.78rem' }}>
                        <label>
                          <span style={{ color: 'var(--ink-500)' }}>Last Checked</span>
                          <input
                            type="date"
                            className="input"
                            style={{ padding: '0.32rem 0.45rem', fontSize: '0.8rem' }}
                            value={record.lastContactDate || ''}
                            onChange={(e) =>
                              saveOutreach({
                                ...record,
                                lastContactDate: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label>
                          <span style={{ color: 'var(--ink-500)' }}>Follow-up Date</span>
                          <input
                            type="date"
                            className="input"
                            style={{ padding: '0.32rem 0.45rem', fontSize: '0.8rem' }}
                            value={record.followUpDate || ''}
                            onChange={(e) =>
                              saveOutreach({
                                ...record,
                                followUpDate: e.target.value,
                              })
                            }
                          />
                        </label>
                      </div>
                    </td>

                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <Link
                          to={`/emails?startup=${record.startupId}`}
                          className="btn btn-secondary btn-sm"
                          title="Open in Email Generator"
                        >
                          <Mail size={13} /> Draft
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          aria-label={`Delete outreach for ${record.startupName}`}
                          onClick={() => removeOutreach(record.id, record.startupName)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card View */}
          <div className="tracker-mobile-cards">
            {filtered.map((record) => (
              <article key={`${record.id}-mobile`} className="card" style={{ display: 'grid', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '1rem' }}>
                      <Link to={`/startups/${record.startupId}`}>{record.startupName}</Link>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-600)' }}>
                      {record.founderName}
                    </div>
                  </div>
                  <span className={`badge ${STATUS_BADGE[record.status] || 'badge-slate'}`}>
                    {record.status}
                  </span>
                </div>

                {record.subject && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-600)' }}>
                    <strong>Subject:</strong> {record.subject}
                  </div>
                )}

                <div className="form-field">
                  <label>Status</label>
                  <select
                    className="select"
                    aria-label={`Mobile status for ${record.startupName}`}
                    value={record.status}
                    onChange={(e) =>
                      changeOutreachStatus(record.id, e.target.value, record.startupName)
                    }
                  >
                    {OUTREACH_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Notes</label>
                  <textarea
                    className="textarea"
                    rows={2}
                    placeholder="Add research notes or next step..."
                    value={record.notes}
                    onChange={(e) =>
                      saveOutreach({
                        ...record,
                        notes: e.target.value,
                      })
                    }
                    style={{ minHeight: 62, fontSize: '0.84rem' }}
                  />
                </div>

                <div className="grid-2" style={{ gap: '0.6rem' }}>
                  <div className="form-field">
                    <label>Last Checked</label>
                    <input
                      type="date"
                      className="input"
                      value={record.lastContactDate || ''}
                      onChange={(e) =>
                        saveOutreach({
                          ...record,
                          lastContactDate: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Follow-up Date</label>
                    <input
                      type="date"
                      className="input"
                      value={record.followUpDate || ''}
                      onChange={(e) =>
                        saveOutreach({
                          ...record,
                          followUpDate: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <Link
                    to={`/emails?startup=${record.startupId}`}
                    className="btn btn-secondary btn-sm"
                  >
                    <Mail size={13} /> Open Draft
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => removeOutreach(record.id, record.startupName)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
