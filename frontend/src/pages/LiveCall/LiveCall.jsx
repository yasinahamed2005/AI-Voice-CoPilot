import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiActivity, FiZap, FiFileText, FiMessageSquare, FiSend, FiMic } from 'react-icons/fi';
import TranscriptPanel from '../../components/TranscriptPanel/TranscriptPanel';
import SuggestionCard from '../../components/SuggestionCard/SuggestionCard';
import SummaryCard from '../../components/SummaryCard/SummaryCard';
import VoiceButton from '../../components/VoiceButton/VoiceButton';
import Toast from '../../components/Toast/Toast';
import { api } from '../../services/api';
import {
  customers as mockCustomers,
  liveTranscript as initialTranscript,
  aiAnalysis as initialAnalysis,
  aiSuggestions as initialSuggestions,
  meetingSummary as initialSummary,
} from '../../utils/mockData';
import './LiveCall.css';

function LiveCall() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [isCallActive, setIsCallActive] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Live state driven by AI Pipeline
  const [transcriptEntries, setTranscriptEntries] = useState(initialTranscript.entries);
  const [analysis, setAnalysis] = useState(initialAnalysis);
  const [suggestions, setSuggestions] = useState(initialSuggestions);
  const [summary, setSummary] = useState(initialSummary);
  const [emailDraft, setEmailDraft] = useState(null);

  const recognitionRef = useRef(null);
  const customerId = customer?.id || customer?._id || customer?.publicId || id;

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        if (id) {
          const data = await api.getCustomerById(id);
          if (data) setCustomer(data);
        }
      } catch (err) {
        console.error('Failed to load customer details:', err);
        const fallback = mockCustomers.find((c) => String(c.id) === String(id)) || mockCustomers[0];
        setCustomer(fallback);
      }
    };
    fetchCustomer();
  }, [id]);

  // Setup Web Speech API for real-time voice speech recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const lastResult = event.results[event.results.length - 1];
        if (lastResult.isFinal) {
          const spokenText = lastResult[0].transcript;
          handleProcessSpeech(spokenText, 'Customer');
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        if (isListening && isCallActive) {
          try {
            recognition.start();
          } catch (e) {
            setIsListening(false);
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
    }
  }, [isListening, isCallActive]);

  const toggleMic = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);

    if (recognitionRef.current) {
      if (!newMutedState && isCallActive) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
          setToastMessage('Voice Recognition Active: Speak into your microphone!');
        } catch (e) {
          console.warn('Recognition start failed:', e);
        }
      } else {
        recognitionRef.current.stop();
        setIsListening(false);
        setToastMessage('Microphone muted.');
      }
    }
  };

  const handleProcessSpeech = async (text, speaker = 'Customer') => {
    if (!text.trim()) return;
    setIsProcessing(true);

    const newEntry = {
      id: Date.now(),
      speaker,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setTranscriptEntries((prev) => [...prev, newEntry]);

    try {
      // Execute the 10-step AI PIPELINE backend!
      const pipelineResult = await api.runAiPipeline({
        text,
        customerId,
        speaker,
      });

      if (pipelineResult) {
        if (pipelineResult.sentiment) {
          setAnalysis((prev) => ({
            ...prev,
            sentiment: pipelineResult.sentiment.sentiment,
            sentimentScore: pipelineResult.sentiment.score,
            engagement: pipelineResult.sentiment.engagement,
            buyingSignals: pipelineResult.sentiment.buyingSignals,
          }));
        }

        if (pipelineResult.suggestions?.suggestions) {
          setSuggestions(pipelineResult.suggestions.suggestions);
        }

        if (pipelineResult.summary) {
          setSummary((prev) => ({
            ...prev,
            keyPoints: pipelineResult.summary.keyPoints || prev.keyPoints,
            nextSteps: pipelineResult.summary.nextSteps || prev.nextSteps,
            actionItems: pipelineResult.summary.actionItems || prev.actionItems,
          }));
        }

        if (pipelineResult.email) {
          setEmailDraft(pipelineResult.email);
        }

        setToastMessage(`AI Pipeline Executed: Intent (${pipelineResult.intent?.primary?.name || 'detected'})`);
      }
    } catch (error) {
      console.error('AI Pipeline error:', error);
      setToastMessage('AI Pipeline processing error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSimulateSubmit = (e) => {
    e.preventDefault();
    if (inputText) {
      handleProcessSpeech(inputText, 'Customer');
      setInputText('');
    }
  };

  const handleEndCall = () => {
    setIsCallActive(false);
    if (recognitionRef.current) recognitionRef.current.stop();
    setIsListening(false);
    setToastMessage('Call ended. Meeting summary and follow-up email ready!');
  };

  const currentCustomer = customer || {
    id: id || 1,
    name: 'Sarah Mitchell',
    company: 'Acme Corp',
    avatar: 'SM',
  };

  return (
    <div className="live-call-page">
      <div className="live-call-topbar">
        <Link to={`/customers/${currentCustomer.id || currentCustomer._id || currentCustomer.publicId || id}`} className="back-link">
          <FiArrowLeft /> Back
        </Link>
        <div className="live-call-info">
          <div className="avatar">{currentCustomer.avatar}</div>
          <div>
            <h2 className="live-call-customer">{currentCustomer.name}</h2>
            <span className="live-call-company">{currentCustomer.company}</span>
          </div>
          {isCallActive ? (
            <span className="live-call-status">
              <span className="live-dot" /> Live — {isListening ? 'Listening...' : 'Connected'}
            </span>
          ) : (
            <span className="live-call-status" style={{ color: 'var(--text-muted)' }}>
              Call Ended
            </span>
          )}
        </div>

        <VoiceButton
          isActive={isCallActive}
          isMuted={isMuted}
          onToggle={toggleMic}
          onEndCall={handleEndCall}
        />
      </div>

      {/* Voice Simulation Input Toolbar */}
      {isCallActive && (
        <div className="speech-simulation-bar" style={{ padding: '12px 20px', background: 'var(--bg-secondary)', borderRadius: '10px', marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <FiMic style={{ color: isListening ? '#22c55e' : 'var(--text-muted)', fontSize: '1.2rem' }} />
          <form onSubmit={handleSimulateSubmit} style={{ display: 'flex', flex: 1, gap: '10px' }}>
            <input
              type="text"
              className="form-control-custom"
              placeholder="Type customer speech or click mic to speak (e.g. 'Can you tell me about pricing and CRM integration?')"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn-primary-custom" disabled={isProcessing}>
              <FiSend /> {isProcessing ? 'AI Processing...' : 'Simulate Customer Voice'}
            </button>
          </form>
        </div>
      )}

      <div className="live-call-grid">
        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiMessageSquare /> Live Transcript
            </span>
            <span className="panel-badge">{isCallActive ? (isListening ? 'Listening' : 'Recording') : 'Saved'}</span>
          </div>
          <div className="live-call-panel-body">
            <TranscriptPanel transcript={{ entries: transcriptEntries }} />
          </div>
        </div>

        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiActivity /> AI Analysis
            </span>
            <span className={`panel-badge badge-${analysis.sentiment.toLowerCase()}`}>
              {analysis.sentiment}
            </span>
          </div>
          <div className="live-call-panel-body">
            <div className="analysis-content">
              <div className="analysis-metric">
                <span className="analysis-metric-label">Sentiment Score</span>
                <div className="analysis-bar">
                  <div
                    className="analysis-bar-fill"
                    style={{ width: `${analysis.sentimentScore}%` }}
                  />
                </div>
                <span className="analysis-metric-value">{analysis.sentimentScore}%</span>
              </div>

              <div className="analysis-metric">
                <span className="analysis-metric-label">Engagement</span>
                <span className="analysis-tag">{analysis.engagement}</span>
              </div>

              <div className="analysis-section">
                <h4 className="analysis-section-title">Buying Signals</h4>
                <ul className="analysis-list">
                  {analysis.buyingSignals?.map((signal, i) => (
                    <li key={i}>{signal}</li>
                  ))}
                </ul>
              </div>

              <div className="analysis-section">
                <h4 className="analysis-section-title">Talk Ratio</h4>
                <div className="talk-ratio">
                  <div className="talk-ratio-bar">
                    <div
                      className="talk-ratio-agent"
                      style={{ width: `${analysis.talkRatio?.agent || 45}%` }}
                    />
                    <div
                      className="talk-ratio-customer"
                      style={{ width: `${analysis.talkRatio?.customer || 55}%` }}
                    />
                  </div>
                  <div className="talk-ratio-labels">
                    <span>Agent {analysis.talkRatio?.agent || 45}%</span>
                    <span>Customer {analysis.talkRatio?.customer || 55}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiZap /> AI Suggestions
            </span>
            <span className="panel-badge">{suggestions.length} active</span>
          </div>
          <div className="live-call-panel-body">
            <div className="suggestions-list">
              {suggestions.map((suggestion, index) => (
                <SuggestionCard key={suggestion.id || index} suggestion={suggestion} />
              ))}
            </div>
          </div>
        </div>

        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiFileText /> Meeting Summary & Follow-up Email
            </span>
            <span className="panel-badge">{summary.duration || '04:15'}</span>
          </div>
          <div className="live-call-panel-body">
            <SummaryCard summary={summary} />
            {emailDraft && (
              <div className="email-draft-box" style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '0.875rem', color: 'var(--primary)' }}>Automated Follow-up Email Draft:</h4>
                <p style={{ fontSize: '0.8125rem', whiteSpace: 'pre-line', margin: 0, color: 'var(--text-secondary)' }}>{emailDraft.body}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {toastMessage && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 3000 }}>
          <Toast message={toastMessage} type="info" onClose={() => setToastMessage('')} />
        </div>
      )}
    </div>
  );
}

export default LiveCall;
