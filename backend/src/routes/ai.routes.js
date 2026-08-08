const express = require('express');
const {
	assistCall,
	analyzeLiveCall,
	finalizeLiveCall,
	getLiveCallState,
	receiveLiveChunk,
	startLiveCall,
	streamLiveCall,
	nextBestAction,
	selfCheck
} = require('../controllers/ai.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.post('/assist-call', assistCall);
router.post('/analyze-call', analyzeLiveCall);
router.get('/live-call/:callId/state', getLiveCallState);
router.get('/live-call/:callId/stream', streamLiveCall);
router.post('/live-call/:callId/start', startLiveCall);
router.post('/live-call/:callId/chunk', receiveLiveChunk);
router.post('/live-call/:callId/finalize', finalizeLiveCall);
router.post('/next-best-action', nextBestAction);
router.post('/self-check', selfCheck);

module.exports = router;
