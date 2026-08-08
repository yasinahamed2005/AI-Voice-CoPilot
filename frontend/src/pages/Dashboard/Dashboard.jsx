import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPhone, FiCheckCircle, FiClock, FiCpu, FiUsers, FiBarChart2, FiArrowRight } from 'react-icons/fi';
import DashboardCard from '../../components/DashboardCard/DashboardCard';
import { api } from '../../services/api';
import { dashboardStats as fallbackStats, quickActions } from '../../utils/mockData';
import './Dashboard.css';

const actionIcons = {
  phone: FiPhone,
  users: FiUsers,
  history: FiClock,
  chart: FiBarChart2,
};

function Dashboard() {
  const [stats, setStats] = useState(fallbackStats);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await api.getDashboardStats();
        if (data) {
          setStats((prev) => ({ ...prev, ...data }));
        }
      } catch (error) {
        console.error('Failed to load dashboard stats:', error);
      }
    };

    loadStats();
  }, []);

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back! Here&apos;s your sales overview for today.</p>
      </div>

      <div className="stats-grid">
        <DashboardCard
          title="Today's Calls"
          value={stats.todaysCalls}
          icon={FiPhone}
          color="primary"
          trend={{ positive: true, value: '12% vs yesterday' }}
        />
        <DashboardCard
          title="Completed Calls"
          value={stats.completedCalls}
          icon={FiCheckCircle}
          color="success"
        />
        <DashboardCard
          title="Pending Calls"
          value={stats.pendingCalls}
          icon={FiClock}
          color="warning"
        />
        <DashboardCard
          title="AI Status"
          value={stats.aiStatus}
          icon={FiCpu}
          color="info"
          subtitle={stats.aiStatusDetail}
        />
      </div>

      <div className="dashboard-grid">
        <div className="card-custom">
          <div className="card-custom-header">
            <h2 className="card-custom-title">Quick Actions</h2>
          </div>
          <div className="quick-actions">
            {quickActions.map((action) => {
              const Icon = actionIcons[action.icon];
              return (
                <Link key={action.id} to={action.path} className="quick-action-item">
                  <div className="quick-action-icon">
                    <Icon />
                  </div>
                  <span className="quick-action-label">{action.label}</span>
                  <FiArrowRight className="quick-action-arrow" />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="card-custom">
          <div className="card-custom-header">
            <h2 className="card-custom-title">Recent Activity</h2>
          </div>
          <div className="recent-activity">
            <div className="activity-item">
              <div className="activity-dot activity-dot-success" />
              <div className="activity-content">
                <span className="activity-text">Call completed with Sarah Mitchell</span>
                <span className="activity-time">10 min ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot activity-dot-primary" />
              <div className="activity-content">
                <span className="activity-text">AI suggestion applied during live call</span>
                <span className="activity-time">25 min ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot activity-dot-warning" />
              <div className="activity-content">
                <span className="activity-text">Follow-up scheduled with James Rodriguez</span>
                <span className="activity-time">1 hour ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot activity-dot-success" />
              <div className="activity-content">
                <span className="activity-text">New customer added: Lisa Anderson</span>
                <span className="activity-time">2 hours ago</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
