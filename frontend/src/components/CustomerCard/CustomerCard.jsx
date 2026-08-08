import { Link } from 'react-router-dom';
import { FiPhone, FiMail, FiDollarSign } from 'react-icons/fi';
import './CustomerCard.css';

function CustomerCard({ customer }) {
  const customerId = customer.id || customer._id || customer.publicId;
  const statusClass = {
    Interested: 'badge-interested',
    Negotiating: 'badge-negotiating',
    Rejected: 'badge-rejected',
    Lead: 'badge-neutral',
  }[customer.status || customer.stage] || 'badge-neutral';

  return (
    <Link to={`/customers/${customerId}`} className="customer-card">
      <div className="customer-card-header">
        <div className="avatar">{customer.avatar}</div>
        <div className="customer-card-info">
          <h3 className="customer-card-name">{customer.name}</h3>
          <p className="customer-card-company">{customer.company || customer.segment || 'Inside Sales Lead'}</p>
        </div>
        <span className={`badge-status ${statusClass}`}>{customer.status || customer.stage || 'Lead'}</span>
      </div>

      <div className="customer-card-details">
        <div className="customer-card-detail">
          <FiMail className="customer-card-icon" />
          <span>{customer.email}</span>
        </div>
        <div className="customer-card-detail">
          <FiPhone className="customer-card-icon" />
          <span>{customer.phone}</span>
        </div>
        <div className="customer-card-detail">
          <FiDollarSign className="customer-card-icon" />
          <span>{customer.budget || customer.kycStatus || 'Budget on request'}</span>
        </div>
      </div>

      <div className="customer-card-footer">
        <span className="customer-card-industry">{customer.industry || customer.stage || 'Lead'}</span>
        <span className="customer-card-date">Last contact: {customer.lastContact || customer.lastContactedAt || 'Recently'}</span>
      </div>
    </Link>
  );
}

export default CustomerCard;
