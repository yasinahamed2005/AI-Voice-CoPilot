const express = require('express');
const {
  createCustomer,
  getCustomer,
  listCustomers,
  updateCustomer
} = require('../controllers/customer.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/', listCustomers);
router.post('/', createCustomer);
router.get('/:id', getCustomer);
router.patch('/:id', updateCustomer);

module.exports = router;
