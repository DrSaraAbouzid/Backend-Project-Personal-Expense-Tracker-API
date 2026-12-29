const express = require('express');
const mongoose = require('mongoose');
const Expense = require('../models/expense');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

const allowedExpenseUpdates = ['title', 'amount', 'category', 'notes', 'isPaid'];

router.post('/expenses', async (req, res) => {
  try {
    const expense = new Expense({ ...req.body, owner: req.user._id });
    await expense.save();
    res.status(201).json(expense);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: 'Unable to fetch expenses' });
  }
});

router.get('/expenses/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    const expense = await Expense.findOne({ _id: req.params.id, owner: req.user._id });
    if (!expense) return res.status(404).json({ error: 'Expense not found' });
    res.json(expense);
  } catch (error) {
    res.status(500).json({ error: 'Unable to fetch expense' });
  }
});

router.patch('/expenses/:id', async (req, res) => {
  const updates = Object.keys(req.body);
  const isValidOperation = updates.length > 0 &&
    updates.every((field) => allowedExpenseUpdates.includes(field));

  if (!isValidOperation) return res.status(400).json({ error: 'Invalid expense updates' });

  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ error: 'Expense not found' });
    res.json(expense);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/expenses/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id
    });
    if (!expense) return res.status(404).json({ error: 'Expense not found' });
    res.json({ message: 'Expense deleted successfully', expense });
  } catch (error) {
    res.status(500).json({ error: 'Unable to delete expense' });
  }
});

module.exports = router;
