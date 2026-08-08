import { useState } from 'react';
import { FiTrendingUp, FiUsers, FiUserX, FiPhone, FiCalendar } from 'react-icons/fi';
import DashboardCard from '../../components/DashboardCard/DashboardCard';
import AnalyticsChart from '../../components/AnalyticsChart/AnalyticsChart';
import { analyticsData } from '../../utils/mockData';
import './Analytics.css';

const timeRanges = ['This Week', 'This Month', 'This Quarter'];

function Analytics() {
  const [selectedRange, setSelectedRange] = useState('This Month');

  return (
    <div className="analytics-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Track inside sales performance and live AI conversion metrics</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <FiCalendar style={{ color: 'var(--text-muted)' }} />
          {timeRanges.map((range) => (
            <button
              key={range}
              className={`filter-chip ${selectedRange === range ? 'filter-chip-active' : ''}`}
              onClick={() => setSelectedRange(range)}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="stats-grid">
        <DashboardCard
          title="Conversion Rate"
          value={`${analyticsData.conversionRate}%`}
          icon={FiTrendingUp}
          color="success"
          trend={{ positive: true, value: '5% vs last period' }}
        />
        <DashboardCard
          title="Interested Customers"
          value={analyticsData.interestedCustomers}
          icon={FiUsers}
          color="primary"
        />
        <DashboardCard
          title="Rejected Customers"
          value={analyticsData.rejectedCustomers}
          icon={FiUserX}
          color="warning"
        />
        <DashboardCard
          title="Total Calls"
          value={analyticsData.totalCalls}
          icon={FiPhone}
          color="info"
          subtitle={`Avg duration: ${analyticsData.avgCallDuration}`}
        />
      </div>

      <div className="analytics-charts-grid">
        <div className="card-custom">
          <AnalyticsChart
            type="bar"
            data={analyticsData.monthlyCalls}
            dataKey="calls"
            xKey="month"
            title="Monthly Calls & Conversions"
          />
        </div>

        <div className="card-custom">
          <AnalyticsChart
            type="pie"
            data={analyticsData.sentimentBreakdown}
            title="Sentiment Breakdown"
          />
        </div>
      </div>

      <div className="card-custom" style={{ marginTop: '20px' }}>
        <h3 className="card-custom-title" style={{ marginBottom: '16px' }}>Top Inside Sales Performers</h3>
        <div className="top-performers">
          {analyticsData.topPerformers.map((performer, index) => (
            <div key={index} className="performer-item">
              <span className="performer-rank">#{index + 1}</span>
              <span className="performer-name">{performer.name}</span>
              <span className="performer-conversions">{performer.conversions} conversions</span>
              <div className="performer-bar">
                <div
                  className="performer-bar-fill"
                  style={{ width: `${(performer.conversions / 12) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Analytics;
