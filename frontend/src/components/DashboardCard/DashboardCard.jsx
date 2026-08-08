import './DashboardCard.css';

function DashboardCard({ title, value, icon: Icon, color = 'primary', trend, subtitle }) {
  return (
    <div className={`dashboard-card dashboard-card-${color}`}>
      <div className="dashboard-card-content">
        <span className="dashboard-card-title">{title}</span>
        <span className="dashboard-card-value">{value}</span>
        {subtitle && <span className="dashboard-card-subtitle">{subtitle}</span>}
        {trend && (
          <span className={`dashboard-card-trend ${trend.positive ? 'trend-up' : 'trend-down'}`}>
            {trend.positive ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>
      {Icon && (
        <div className={`dashboard-card-icon dashboard-card-icon-${color}`}>
          <Icon />
        </div>
      )}
    </div>
  );
}

export default DashboardCard;
