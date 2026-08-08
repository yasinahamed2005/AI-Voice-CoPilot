const express = require('express');
const { dailySummary, getCustomerSummary } = require('../controllers/summary.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/daily', dailySummary);
router.get('/customers/:customerId', getCustomerSummary);

module.exports = router;
