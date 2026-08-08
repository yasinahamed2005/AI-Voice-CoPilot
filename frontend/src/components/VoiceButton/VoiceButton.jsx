import { FiMic, FiMicOff, FiPhoneOff } from 'react-icons/fi';
import './VoiceButton.css';

function VoiceButton({ isActive = false, isMuted = false, onToggle, onEndCall }) {
  return (
    <div className="voice-button-group">
      <button
        type="button"
        className={`voice-btn voice-btn-mic ${isActive ? 'active' : ''} ${isMuted ? 'muted' : ''}`}
        onClick={onToggle}
        aria-label={isMuted ? 'Unmute' : 'Mute'}
      >
        {isMuted ? <FiMicOff /> : <FiMic />}
      </button>

      {isActive && onEndCall && (
        <button
          type="button"
          className="voice-btn voice-btn-end"
          onClick={onEndCall}
          aria-label="End call"
        >
          <FiPhoneOff />
        </button>
      )}
    </div>
  );
}

export default VoiceButton;
