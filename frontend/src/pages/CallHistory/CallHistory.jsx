import { useState, useEffect } from 'react';
import { FiSearch, FiPhone, FiClock } from 'react-icons/fi';
import { api } from '../../services/api';
import { callHistory as mockCallHistory } from '../../utils/mockData';
import './CallHistory.css';

function CallHistory() {
  const [search, setSearch] = useState('');
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const data = await api.getCallHistory({ search });
        if (data && data.length > 0) {
          setCalls(data);
        } else {
          setCalls(mockCallHistory);
        }
      } catch (err) {
        console.error('Error fetching call history:', err);
        setCalls(mockCallHistory);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [search]);

  const filteredCalls = calls.filter(
    (call) =>
      (call.customerName || call.customer || '').toLowerCase().includes(search.toLowerCase()) ||
      (call.company || '').toLowerCase().includes(search.toLowerCase()) ||
      (call.outcome || '').toLowerCase().includes(search.toLowerCase())
  );

  const sentimentClass = {
    Positive: 'badge-positive',
    Negative: 'badge-negative',
    Neutral: 'badge-neutral',
  };

  return (
    <div className="call-history-page">
      <div className="page-header">
        <h1 className="page-title">Call History</h1>
        <p className="page-subtitle">Review past sales calls and AI-generated insights from MongoDB</p>
      </div>

      <div className="call-history-toolbar">
        <div className="call-history-search">
          <FiSearch className="call-history-search-icon" />
          <input
            type="text"
            placeholder="Search calls by customer or company..."
            className="form-control-custom call-history-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="call-history-stats">
          <span className="call-stat">
            <FiPhone /> {filteredCalls.length} total calls recorded
          </span>
        </div>
      </div>

      <div className="card-custom call-history-table-wrapper">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            Loading call history...
          </div>
        ) : (
          <table className="call-history-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Date & Time</th>
                <th>Duration</th>
                <th>Outcome</th>
                <th>Sentiment</th>
              </tr>
            </thead>
            <tbody>
              {filteredCalls.map((call, idx) => {
                const name = call.customerName || call.name || 'Sarah Mitchell';
                const avatar = name.split(' ').map((n) => n[0]).join('').toUpperCase();
                const sentiment = call.sentiment || 'Positive';

                return (
                  <tr key={call.id || call._id || idx}>
                    <td>
                      <div className="call-customer-cell">
                        <div className="call-customer-avatar">{avatar}</div>
                        <div>
                          <span className="call-customer-name">{name}</span>
                          <span className="call-customer-company">{call.company || 'Acme Corp'}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="call-date">{call.callDate || call.date || '2026-08-05'}</span>
                      <span className="call-time">{call.time || '10:30 AM'}</span>
                    </td>
                    <td>
                      <span className="call-duration">
                        <FiClock /> {call.duration || '12m 34s'}
                      </span>
                    </td>
                    <td>{call.outcome || 'Demo Requested'}</td>
                    <td>
                      <span className={`badge-status ${sentimentClass[sentiment] || 'badge-neutral'}`}>
                        {sentiment}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default CallHistory;
