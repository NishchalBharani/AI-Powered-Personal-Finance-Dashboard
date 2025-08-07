const Transaction = require('../models/Transaction');
const { body, validationResult } = require('express-validator');

const getTransactions = async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;
    const query = { userId: req.userId };
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    const transactions = await Transaction.find(query).sort({ date: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
};

const createTransaction = [
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('category').notEmpty().withMessage('Category is required'),
  body('description').optional().isString().withMessage('Description must be a string'),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array().map(err => err.msg) });
      }
      const { amount, category, description } = req.body;
      const transaction = new Transaction({
        userId: req.userId,
        amount,
        category,
        description
      });
      await transaction.save();
      res.status(201).json(transaction);
    } catch (err) {
      res.status(500).json({ error: 'Failed to create transaction' });
    }
  }
];

const getSpendingInsights = async (req, res) => {
  try {
    const insights = await Transaction.aggregate([
      { $match: { userId: req.userId } },
      { $group: { _id: '$category', totalSpent: { $sum: '$amount' } } },
      { $sort: { totalSpent: -1 } }
    ]);
    const recommendations = insights.map(insight => {
      const { _id: category, totalSpent } = insight;
      if (totalSpent > 100) {
        return `High spending in ${category}: $${totalSpent}. Consider reducing expenses.`;
      }
      return `Spending in ${category}: $${totalSpent}. Looks reasonable.`;
    });
    res.json({ insights, recommendations });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findOneAndDelete({ _id: id, userId: req.userId });
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
};

module.exports = { getTransactions, createTransaction, getSpendingInsights, deleteTransaction };