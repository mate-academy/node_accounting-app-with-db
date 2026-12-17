'use strict';

const express = require('express');
const usersRouter = require('./routes/users');
const expensesRouter = require('./routes/expenses');
const { errorHandler } = require('./middlewares/errorHandler');

function createServer() {
  const app = express();

  app.use(express.json());
  app.use('/users', usersRouter);
  app.use('/expenses', expensesRouter);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createServer,
};
