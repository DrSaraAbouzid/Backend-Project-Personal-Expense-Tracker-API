require('dotenv').config({path: __dirname + '/.env'});
const express = require('express');
const connectDB = require('./db/mongoose');
const userRouter = require('./routers/user');
const expenseRouter = require('./routers/expense');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Personal Expense Tracker API is running' });
});

app.use(userRouter);
app.use(expenseRouter);

// JSON response for unknown routes.
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
    .catch((error) => {
      console.error('Failed to start server:', error.message);
      process.exit(1);
    });
}

module.exports = app;
