import { FiCheck, FiArrowRight } from 'react-icons/fi';
import './SummaryCard.css';

function SummaryCard({ summary }) {
  return (
    <div className="summary-card">
      <div className="summary-section">
        <h4 className="summary-section-title">Key Points</h4>
        <ul className="summary-list">
          {summary.keyPoints.map((point, index) => (
            <li key={index} className="summary-list-item">
              <FiCheck className="summary-check-icon" />
              {point}
            </li>
          ))}
        </ul>
      </div>

      <div className="summary-section">
        <h4 className="summary-section-title">Next Steps</h4>
        <ul className="summary-list">
          {summary.nextSteps.map((step, index) => (
            <li key={index} className="summary-list-item">
              <FiArrowRight className="summary-arrow-icon" />
              {step}
            </li>
          ))}
        </ul>
      </div>

      <div className="summary-section">
        <h4 className="summary-section-title">Action Items</h4>
        <div className="summary-actions">
          {summary.actionItems.map((item, index) => (
            <div key={index} className="summary-action-item">
              <span className="summary-action-task">{item.task}</span>
              <div className="summary-action-meta">
                <span>{item.assignee}</span>
                <span className="summary-action-due">Due: {item.due}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SummaryCard;
