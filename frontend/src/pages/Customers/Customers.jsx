import { useState, useEffect } from 'react';
import { FiSearch, FiFilter, FiUserPlus } from 'react-icons/fi';
import CustomerCard from '../../components/CustomerCard/CustomerCard';
import Modal from '../../components/Modal/Modal';
import Toast from '../../components/Toast/Toast';
import { api } from '../../services/api';
import { customers as mockCustomers } from '../../utils/mockData';
import './Customers.css';

const statusFilters = ['All', 'Interested', 'Negotiating', 'Rejected'];

function Customers() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [customersList, setCustomersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Customer Form State
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [budget, setBudget] = useState('$50,000');
  const [industry, setIndustry] = useState('Technology');
  const [status, setStatus] = useState('Interested');
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await api.getCustomers(statusFilter, search);
      if (data && data.length > 0) {
        setCustomersList(data);
      } else {
        // Fallback to mock customers filtered
        const filtered = mockCustomers.filter((c) => {
          const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.company.toLowerCase().includes(search.toLowerCase());
          const matchStatus = statusFilter === 'All' || c.status === statusFilter;
          return matchSearch && matchStatus;
        });
        setCustomersList(filtered);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
      setCustomersList(mockCustomers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, statusFilter]);

  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const validateForm = () => {
    const errors = {};
    if (!name.trim()) errors.name = 'Full name is required.';
    if (!company.trim()) errors.company = 'Company is required.';
    if (!email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (!/^[+()\d\s-]{7,}$/.test(phone.trim())) {
      errors.phone = 'Enter a valid phone number.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setToastType('error');
      setToastMessage('Please fill in all required fields correctly.');
      return;
    }

    setIsSaving(true);
    try {
      const avatar = name.trim().split(/\s+/).map((n) => n[0]).join('').toUpperCase().slice(0, 2);
      await api.createCustomer({
        name: name.trim(),
        company: company.trim(),
        email: email.trim(),
        phone: phone.trim(),
        budget,
        industry,
        status,
        avatar: avatar || 'CU',
      });
      setToastType('success');
      setToastMessage(`Customer ${name.trim()} added successfully!`);
      setIsModalOpen(false);
      setName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setBudget('$50,000');
      setIndustry('Technology');
      setStatus('Interested');
      setFormErrors({});
      await fetchCustomers();
    } catch (err) {
      setToastType('error');
      setToastMessage(err.message || 'Failed to add customer');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="customers-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">Manage and track your customer relationships in MongoDB</p>
        </div>
        <button className="btn-primary-custom" onClick={() => setIsModalOpen(true)}>
          <FiUserPlus /> Add New Customer
        </button>
      </div>

      <div className="customers-toolbar">
        <div className="customers-search">
          <FiSearch className="customers-search-icon" />
          <input
            type="text"
            placeholder="Search by name, company, or email..."
            className="form-control-custom customers-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="customers-filters">
          <FiFilter className="customers-filter-icon" />
          {statusFilters.map((st) => (
            <button
              key={st}
              className={`filter-chip ${statusFilter === st ? 'filter-chip-active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="customers-count">
        Showing {customersList.length} customers
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Loading customers from MongoDB...
        </div>
      ) : (
        <div className="customers-grid">
          {customersList.map((cust) => (
            <CustomerCard key={cust.id || cust._id} customer={cust} />
          ))}
        </div>
      )}

      {!loading && customersList.length === 0 && (
        <div className="customers-empty">
          <p>No customers found matching your search criteria.</p>
        </div>
      )}

      {/* Add Customer Modal */}
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setFormErrors({}); }} title="Add New Customer">
        <form onSubmit={handleAddCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="form-label-custom">Full Name</label>
            <input type="text" className="form-control-custom" placeholder="e.g. Eleanor Vance" value={name} onChange={(e) => setName(e.target.value)} required />
            {formErrors.name && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{formErrors.name}</span>}
          </div>
          <div>
            <label className="form-label-custom">Company</label>
            <input type="text" className="form-control-custom" placeholder="e.g. Vanguard Tech" value={company} onChange={(e) => setCompany(e.target.value)} required />
            {formErrors.company && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{formErrors.company}</span>}
          </div>
          <div>
            <label className="form-label-custom">Email Address</label>
            <input type="email" className="form-control-custom" placeholder="eleanor@vanguard.io" value={email} onChange={(e) => setEmail(e.target.value)} required />
            {formErrors.email && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{formErrors.email}</span>}
          </div>
          <div>
            <label className="form-label-custom">Phone</label>
            <input type="text" className="form-control-custom" placeholder="+1 (555) 000-1122" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            {formErrors.phone && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{formErrors.phone}</span>}
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1 }}>
              <label className="form-label-custom">Budget</label>
              <input type="text" className="form-control-custom" value={budget} onChange={(e) => setBudget(e.target.value)} />
            </div>
            <div style={{ flex: 1 }}>
              <label className="form-label-custom">Industry</label>
              <select className="form-control-custom" value={industry} onChange={(e) => setIndustry(e.target.value)}>
                <option value="Technology">Technology</option>
                <option value="Finance">Finance</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Retail">Retail</option>
                <option value="Education">Education</option>
              </select>
            </div>
          </div>
          <div>
            <label className="form-label-custom">Status</label>
            <select className="form-control-custom" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Interested">Interested</option>
              <option value="Negotiating">Negotiating</option>
              <option value="Rejected">Rejected</option>
              <option value="Lead">Lead</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <button type="button" className="btn-secondary-custom" onClick={() => { setIsModalOpen(false); setFormErrors({}); }}>Cancel</button>
            <button type="submit" className="btn-primary-custom" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Customer'}</button>
          </div>
        </form>
      </Modal>

      {toastMessage && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 3000 }}>
          <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
        </div>
      )}
    </div>
  );
}

export default Customers;
