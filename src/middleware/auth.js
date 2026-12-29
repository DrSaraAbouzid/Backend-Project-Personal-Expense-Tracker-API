const jwt = require('jsonwebtoken');
const User = require('../models/user');

async function auth(req, res, next) {
  try {
    const authorization = req.header('Authorization');
    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Please authenticate' });
    }

    const token = authorization.replace(/^Bearer\s+/, '').trim();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ _id: decoded._id, tokens: token });

    if (!user) return res.status(401).json({ error: 'Please authenticate' });

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Please authenticate' });
  }
}

module.exports = auth;
