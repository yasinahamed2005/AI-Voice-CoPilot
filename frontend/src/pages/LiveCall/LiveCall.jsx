import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiTarget,
  FiZap,
  FiFileText,
  FiMessageSquare,
  FiShoppingBag,
  FiShield,
  FiCheckCircle,
  FiClock,
  FiPlay,
  FiRefreshCw,
  FiTrendingUp,
} from 'react-icons/fi';
import TranscriptPanel from '../../components/TranscriptPanel/TranscriptPanel';
import SuggestionCard from '../../components/SuggestionCard/SuggestionCard';
import SummaryCard from '../../components/SummaryCard/SummaryCard';
import VoiceButton from '../../components/VoiceButton/VoiceButton';
import Toast from '../../components/Toast/Toast';
import { api } from '../../services/api';
import { customers as mockCustomers } from '../../utils/mockData';
import {
  demoCustomer,
  demoCallScript,
  demoProductInfo,
  demoKycChecklist,
  demoCrmUpdate,
  demoCallSummary,
  demoFollowUpEmail,
} from '../../utils/demoCallData';
import './LiveCall.css';

const timeLabel = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

function LiveCall() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Scripted demo state
  const [stepIndex, setStepIndex] = useState(-1); // -1 = not started
  const [phase, setPhase] = useState('idle'); // idle | thinking | suggested | ended
  const [transcript, setTranscript] = useState([]);
  const [snapshot, setSnapshot] = useState({ intent: '—', interest: '—', budget: '—', sentiment: '—' });
  const [currentSuggestion, setCurrentSuggestion] = useState(null);
  const [productVisible, setProductVisible] = useState(false);
  const [kycVisible, setKycVisible] = useState(false);
  const [nextBestAction, setNextBestAction] = useState(null);
  const [callEnded, setCallEnded] = useState(false);

  const timersRef = useRef([]);

  useEffect(() => {
    const fetchCustomer = async () => {
      // The demo route uses a fixed dummy customer — no need to hit the backend.
      if (!id || id === 'demo-call') {
        setCustomer(demoCustomer);
        return;
      }
      try {
        const data = await api.getCustomerById(id);
        if (data) {
          setCustomer(data);
        } else {
          const fallback = mockCustomers.find((c) => String(c.id) === String(id)) || mockCustomers[0];
          setCustomer(fallback);
        }
      } catch (err) {
        console.error('Failed to load customer details:', err);
        const fallback = mockCustomers.find((c) => String(c.id) === String(id)) || mockCustomers[0];
        setCustomer(fallback);
      }
    };
    fetchCustomer();
  }, [id]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const runStep = (index) => {
    if (index >= demoCallScript.length) return;
    const step = demoCallScript[index];

    setStepIndex(index);
    setPhase('thinking');
    setCurrentSuggestion(null);
    setTranscript((prev) => [
      ...prev,
      { id: `c-${step.id}`, speaker: 'Customer', text: step.customer, time: timeLabel() },
    ]);

    const revealTimer = setTimeout(() => {
      setPhase('suggested');
      setCurrentSuggestion(step.aiSuggestion);
      setSnapshot((prev) => ({
        intent: step.intent || prev.intent,
        interest: step.interest || prev.interest,
        sentiment: step.sentiment || prev.sentiment,
        budget: step.budget || prev.budget,
      }));
      if (step.showProductInfo) setProductVisible(true);
      if (step.showKyc) setKycVisible(true);
      if (step.nextBestAction) setNextBestAction(step.nextBestAction);
      setTranscript((prev) => [
        ...prev,
        { id: `a-${step.id}`, speaker: 'Agent', text: step.aiSuggestion, time: timeLabel() },
      ]);
      setToastMessage(`AI Co-Pilot suggestion ready (Step ${index + 1} of ${demoCallScript.length})`);
    }, 1400);

    const advanceTimer = setTimeout(() => {
      if (index === demoCallScript.length - 1) {
        finishCall();
      } else {
        runStep(index + 1);
      }
    }, 4200);

    timersRef.current.push(revealTimer, advanceTimer);
  };

  const resetDemoState = () => {
    clearTimers();
    setStepIndex(-1);
    setPhase('idle');
    setTranscript([]);
    setSnapshot({ intent: '—', interest: '—', budget: '—', sentiment: '—' });
    setCurrentSuggestion(null);
    setProductVisible(false);
    setKycVisible(false);
    setNextBestAction(null);
    setCallEnded(false);
  };

  const startDemo = () => {
    resetDemoState();
    runStep(0);
  };

  const restartDemo = () => {
    resetDemoState();
    runStep(0);
  };

  const finishCall = () => {
    clearTimers();
    setPhase('ended');
    setCallEnded(true);
    setToastMessage('Call ended. CRM updated — summary and follow-up email are ready!');
  };

  const isCallActive = stepIndex > -1 && !callEnded;

  const currentCustomer = customer || demoCustomer;

  return (
    <div className="live-call-page">
      <div className="live-call-topbar">
        <Link to={id && id !== 'demo-call' ? `/customers/${currentCustomer.id || currentCustomer._id || id}` : '/dashboard'} className="back-link">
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
              <span className="live-dot" /> Live Demo — {phase === 'thinking' ? 'AI Analyzing...' : 'Connected'}
            </span>
          ) : callEnded ? (
            <span className="live-call-status" style={{ color: 'var(--text-muted)', background: 'var(--bg-main)' }}>
              Call Ended
            </span>
          ) : (
            <span className="live-call-status" style={{ color: 'var(--text-muted)', background: 'var(--bg-main)' }}>
              Not Started
            </span>
          )}
        </div>

        <VoiceButton isActive={isCallActive} isMuted={false} onToggle={() => setToastMessage('This is a scripted demo call — no live microphone is used.')} onEndCall={finishCall} />
      </div>

      {/* Demo controls */}
      <div className="demo-controls-bar">
        {stepIndex === -1 && !callEnded && (
          <button type="button" className="btn-primary-custom" onClick={startDemo}>
            <FiPlay /> Start Demo Call
          </button>
        )}
        {stepIndex > -1 && (
          <>
            <span className="demo-controls-status">
              {callEnded
                ? 'Demo conversation complete.'
                : `Playing simulated conversation — step ${stepIndex + 1} of ${demoCallScript.length}...`}
            </span>
            <button type="button" className="btn-outline-custom" onClick={restartDemo}>
              <FiRefreshCw /> Restart Demo
            </button>
          </>
        )}
      </div>

      <div className="live-call-grid">
        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiMessageSquare /> Live Transcript
            </span>
            <span className="panel-badge">{callEnded ? 'Saved' : transcript.length > 0 ? 'Live' : 'Waiting'}</span>
          </div>
          <div className="live-call-panel-body">
            {transcript.length === 0 ? (
              <p className="demo-empty-state">Click &quot;Start Demo Call&quot; to begin the simulated conversation.</p>
            ) : (
              <TranscriptPanel transcript={transcript} />
            )}
          </div>
        </div>

        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiTarget /> Customer Intent
            </span>
            <span className={`panel-badge badge-${(snapshot.sentiment || '').toLowerCase()}`}>{snapshot.sentiment}</span>
          </div>
          <div className="live-call-panel-body">
            <div className="intent-snapshot-grid">
              <div className="intent-snapshot-item">
                <span className="analysis-metric-label">Intent</span>
                <span className="analysis-tag">{snapshot.intent}</span>
              </div>
              <div className="intent-snapshot-item">
                <span className="analysis-metric-label">Interest</span>
                <span className="analysis-tag">{snapshot.interest}</span>
              </div>
              <div className="intent-snapshot-item">
                <span className="analysis-metric-label">Budget</span>
                <span className="analysis-tag">{snapshot.budget}</span>
              </div>
              <div className="intent-snapshot-item">
                <span className="analysis-metric-label">Sentiment</span>
                <span className="analysis-tag">{snapshot.sentiment}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiZap /> AI Suggested Reply
            </span>
            <span className="panel-badge">{currentSuggestion ? 'Active' : 'Standby'}</span>
          </div>
          <div className="live-call-panel-body">
            {currentSuggestion ? (
              <SuggestionCard
                suggestion={{
                  type: nextBestAction ? 'action' : 'upsell',
                  title: 'AI Suggested Reply',
                  text: currentSuggestion,
                  priority: nextBestAction ? 'high' : 'medium',
                }}
              />
            ) : (
              <p className="demo-empty-state">The AI Co-Pilot will suggest a reply as soon as the customer speaks.</p>
            )}

            {nextBestAction && (
              <div className="next-best-action-box">
                <h4>
                  <FiTrendingUp /> Next Best Action
                </h4>
                <p>{nextBestAction}</p>
              </div>
            )}
          </div>
        </div>

        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiShoppingBag /> Product Information
            </span>
            <span className="panel-badge">{productVisible ? `${demoProductInfo.length} options` : 'Standby'}</span>
          </div>
          <div className="live-call-panel-body">
            {productVisible ? (
              <div className="product-info-list">
                {demoProductInfo.map((product) => (
                  <div key={product.name} className="product-info-item">
                    <div className="product-info-header">
                      <span className="product-info-name">{product.name}</span>
                      <span className="product-info-price">{product.price}</span>
                    </div>
                    <span className="product-info-spec">{product.spec}</span>
                    <span className="product-info-emi">Pay-in-3: {product.emi}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="demo-empty-state">Product recommendations will appear once buying intent is detected.</p>
            )}
          </div>
        </div>

        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiShield /> KYC Information
            </span>
            <span className="panel-badge">{kycVisible ? 'Pending' : 'Standby'}</span>
          </div>
          <div className="live-call-panel-body">
            {kycVisible ? (
              <div className="kyc-checklist">
                {demoKycChecklist.map((item) => (
                  <div key={item.label} className="kyc-checklist-item">
                    <FiCheckCircle className="kyc-checklist-icon" />
                    <span>{item.label}</span>
                    <span className="kyc-checklist-status">{item.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="demo-empty-state">KYC requirements will appear once the customer asks about documentation.</p>
            )}
          </div>
        </div>

        <div className="live-call-panel">
          <div className="live-call-panel-header">
            <span className="panel-title">
              <FiClock /> Call Progress
            </span>
            <span className="panel-badge">{Math.min(stepIndex + 1, demoCallScript.length)}/{demoCallScript.length}</span>
          </div>
          <div className="live-call-panel-body">
            <div className="progress-steps">
              {demoCallScript.map((step, index) => (
                <div
                  key={step.id}
                  className={`progress-step ${index <= stepIndex ? 'progress-step-done' : ''} ${index === stepIndex && !callEnded ? 'progress-step-active' : ''}`}
                >
                  <span className="progress-step-dot" />
                  <span className="progress-step-text">{step.customer}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {callEnded && (
        <div className="call-complete-section">
          <div className="card-custom call-complete-banner">
            <h2 className="card-custom-title">✅ Call Complete — CRM Update</h2>
            <p className="crm-update-status">{demoCrmUpdate.status}</p>
            <div className="crm-update-fields">
              {demoCrmUpdate.fieldsUpdated.map((f) => (
                <div key={f.field} className="crm-update-field">
                  <span className="crm-update-field-label">{f.field}</span>
                  <span className="crm-update-field-value">{f.value}</span>
                </div>
              ))}
            </div>
            <div className="crm-update-tags">
              {demoCrmUpdate.tags.map((tag) => (
                <span key={tag} className="crm-update-tag">{tag}</span>
              ))}
            </div>
          </div>

          <div className="live-call-grid live-call-grid-summary">
            <div className="live-call-panel">
              <div className="live-call-panel-header">
                <span className="panel-title">
                  <FiFileText /> Call Summary
                </span>
                <span className="panel-badge">{demoCallSummary.duration}</span>
              </div>
              <div className="live-call-panel-body">
                <SummaryCard summary={demoCallSummary} />
              </div>
            </div>

            <div className="live-call-panel">
              <div className="live-call-panel-header">
                <span className="panel-title">
                  <FiFileText /> Follow-up Email
                </span>
                <span className="panel-badge">Draft</span>
              </div>
              <div className="live-call-panel-body">
                <div className="email-draft-box">
                  <h4>Automated Follow-up Email Draft</h4>
                  <p>{demoFollowUpEmail.body}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 3000 }}>
          <Toast message={toastMessage} type="info" onClose={() => setToastMessage('')} />
        </div>
      )}
    </div>
  );
}

export default LiveCall;
