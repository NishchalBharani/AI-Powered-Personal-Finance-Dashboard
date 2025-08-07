const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getTransactions, createTransaction, getSpendingInsights, deleteTransaction } = require('../controllers/transactionController');

router.get('/', authMiddleware, getTransactions);
router.post('/', authMiddleware, createTransaction);
router.get('/insights', authMiddleware, getSpendingInsights);
router.delete('/:id', authMiddleware, deleteTransaction);

module.exports = router;