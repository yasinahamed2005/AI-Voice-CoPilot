import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPhone, FiMail, FiDollarSign, FiBriefcase, FiClock } from 'react-icons/fi';
import { api } from '../../services/api';
import { customers as mockCustomers } from '../../utils/mockData';
import './CustomerDetails.css';

function CustomerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomer = async () => {
      setLoading(true);
      try {
        if (id) {
          const data = await api.getCustomerById(id);
          if (data) {
            setCustomer(data);
          } else {
            const fallback = mockCustomers.find((c) => String(c.id) === String(id)) || mockCustomers[0];
            setCustomer(fallback);
          }
        }
      } catch (err) {
        console.error('Error fetching customer details:', err);
        const fallback = mockCustomers.find((c) => String(c.id) === String(id)) || mockCustomers[0];
        setCustomer(fallback);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomer();
  }, [id]);

  if (loading) {
    return (
      <div className="customer-details-page">
        <div className="card-custom" style={{ textAlign: 'center', padding: '60px' }}>
          <h2>Loading customer details...</h2>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="customer-details-page">
        <div className="card-custom" style={{ textAlign: 'center', padding: '60px' }}>
          <h2>Customer not found</h2>
          <Link to="/customers" className="btn-primary-custom" style={{ marginTop: '16px' }}>
            Back to Customers
          </Link>
        </div>
      </div>
    );
  }

  const statusClass = {
    Interested: 'badge-interested',
    Negotiating: 'badge-negotiating',
    Rejected: 'badge-rejected',
  }[customer.status] || 'badge-neutral';

  const handleStartCall = () => {
    navigate(`/live-call/${customer.id || customer._id}`);
  };

  const pastCallsList = customer.pastCalls?.length
    ? customer.pastCalls
    : [
        { id: 1, date: '2026-08-05', duration: '12m 34s', outcome: 'Demo Requested', summary: 'Customer interested in AI voice copilot capabilities.' },
        { id: 2, date: '2026-07-28', duration: '08m 15s', outcome: 'Initial Call', summary: 'Explored team size and CRM integration specs.' },
      ];

  return (
    <div className="customer-details-page">
      <Link to="/customers" className="back-link">
        <FiArrowLeft /> Back to Customers
      </Link>

      <div className="customer-details-header">
        <div className="customer-profile">
          <div className="avatar avatar-lg">{customer.avatar || 'CU'}</div>
          <div className="customer-profile-info">
            <h1 className="page-title">{customer.name}</h1>
            <p className="page-subtitle">{customer.company}</p>
            <span className={`badge-status ${statusClass}`}>{customer.status}</span>
          </div>
        </div>
        <button className="btn-primary-custom" onClick={handleStartCall}>
          <FiPhone /> Start Live Call
        </button>
      </div>

      <div className="customer-details-grid">
        <div className="card-custom">
          <h2 className="card-custom-title" style={{ marginBottom: '20px' }}>Profile Details</h2>
          <div className="detail-list">
            <div className="detail-item">
              <FiMail className="detail-icon" />
              <div>
                <span className="detail-label">Email</span>
                <span className="detail-value">{customer.email}</span>
              </div>
            </div>
            <div className="detail-item">
              <FiPhone className="detail-icon" />
              <div>
                <span className="detail-label">Phone</span>
                <span className="detail-value">{customer.phone}</span>
              </div>
            </div>
            <div className="detail-item">
              <FiDollarSign className="detail-icon" />
              <div>
                <span className="detail-label">Budget</span>
                <span className="detail-value">{customer.budget || '$50,000'}</span>
              </div>
            </div>
            <div className="detail-item">
              <FiBriefcase className="detail-icon" />
              <div>
                <span className="detail-label">Industry</span>
                <span className="detail-value">{customer.industry || 'Technology'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card-custom">
          <h2 className="card-custom-title" style={{ marginBottom: '20px' }}>Call History & Outcomes</h2>
          <div className="past-calls-list">
            {pastCallsList.map((call, idx) => (
              <div key={call.id || idx} className="past-call-item">
                <div className="past-call-info">
                  <FiClock className="past-call-icon" />
                  <div>
                    <span className="past-call-date">{call.date}</span>
                    <span className="past-call-outcome">{call.outcome}</span>
                  </div>
                </div>
                <span className="past-call-duration">{call.duration}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerDetails;
