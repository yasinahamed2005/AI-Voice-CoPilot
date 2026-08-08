import { FiMessageSquare } from 'react-icons/fi';
import './TranscriptPanel.css';

function TranscriptPanel({ transcript }) {
  return (
    <div className="transcript-panel">
      {transcript.map((entry) => (
        <div
          key={entry.id}
          className={`transcript-entry transcript-${entry.speaker.toLowerCase()}`}
        >
          <div className="transcript-entry-header">
            <span className="transcript-speaker">
              <FiMessageSquare className="transcript-speaker-icon" />
              {entry.speaker}
            </span>
            <span className="transcript-time">{entry.time}</span>
          </div>
          <p className="transcript-text">{entry.text}</p>
        </div>
      ))}
    </div>
  );
}

export default TranscriptPanel;
