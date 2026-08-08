const express = require('express');
const {
  createCall,
  getCall,
  listCalls,
  updateCall
} = require('../controllers/call.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/', listCalls);
router.post('/', createCall);
router.get('/:id', getCall);
router.patch('/:id', updateCall);

module.exports = router;
