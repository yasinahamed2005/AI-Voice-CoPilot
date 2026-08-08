const express = require('express');
const { syncCall, syncCustomer } = require('../controllers/crm.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.post('/customers/:customerId/sync', syncCustomer);
router.post('/calls/:callId/sync', syncCall);

module.exports = router;
