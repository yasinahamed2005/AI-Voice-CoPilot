const { syncCustomerToCrm, logCallOutcome } = require('../services/crm.service');

async function syncCustomer(req, res, next) {
  try {
    const result = await syncCustomerToCrm(req.params.customerId, req.body);

    if (!result) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    return res.json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
}

async function syncCall(req, res, next) {
  try {
    const result = await logCallOutcome(req.params.callId, req.body);

    if (!result) {
      return res.status(404).json({ success: false, message: 'Call not found' });
    }

    return res.json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  syncCall,
  syncCustomer
};
