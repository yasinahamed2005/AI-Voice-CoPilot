import { FiAlertCircle, FiTrendingUp, FiCheckCircle } from 'react-icons/fi';
import './SuggestionCard.css';

const typeConfig = {
  objection: { icon: FiAlertCircle, color: 'warning' },
  upsell: { icon: FiTrendingUp, color: 'info' },
  action: { icon: FiCheckCircle, color: 'success' },
};

function SuggestionCard({ suggestion }) {
  const config = typeConfig[suggestion.type] || typeConfig.action;
  const Icon = config.icon;

  return (
    <div className={`suggestion-card suggestion-${suggestion.priority}`}>
      <div className="suggestion-card-header">
        <div className={`suggestion-icon suggestion-icon-${config.color}`}>
          <Icon />
        </div>
        <div className="suggestion-card-meta">
          <h4 className="suggestion-title">{suggestion.title}</h4>
          <span className={`suggestion-priority priority-${suggestion.priority}`}>
            {suggestion.priority}
          </span>
        </div>
      </div>
      <p className="suggestion-text">{suggestion.text}</p>
    </div>
  );
}

export default SuggestionCard;
