const express = require('express');
const User = require('../models/user');
const auth = require('../middleware/auth');

const router = express.Router();
const allowedProfileUpdates = ['username', 'age', 'monthlyBudget', 'password'];

router.post('/users', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    const token = await user.generateToken();
    res.status(201).json({ user, token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByCredentials(email, password);
    const token = await user.generateToken();
    res.json({ user, token });
  } catch (error) {
    res.status(400).json({ error: 'Unable to login' });
  }
});

router.get('/profile', auth, (req, res) => {
  res.json(req.user);
});

router.patch('/profile', auth, async (req, res) => {
  const updates = Object.keys(req.body);
  const isValidOperation = updates.length > 0 &&
    updates.every((field) => allowedProfileUpdates.includes(field));

  if (!isValidOperation) {
    return res.status(400).json({ error: 'Invalid updates. Allowed: username, age, monthlyBudget, password' });
  }

  try {
    updates.forEach((field) => { req.user[field] = req.body[field]; });
    await req.user.save();
    res.json(req.user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/profile', auth, async (req, res) => {
  try {
    await req.user.deleteOne();
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Unable to delete account' });
  }
});

router.delete('/logout', auth, async (req, res) => {
  try {
    req.user.tokens = req.user.tokens.filter((token) => token !== req.token);
    await req.user.save();
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Unable to log out' });
  }
});

router.delete('/logoutAll', auth, async (req, res) => {
  try {
    req.user.tokens = [];
    await req.user.save();
    res.json({ message: 'Logged out from all sessions' });
  } catch (error) {
    res.status(500).json({ error: 'Unable to log out from all sessions' });
  }
});

module.exports = router;
