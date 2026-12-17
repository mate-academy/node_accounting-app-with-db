'use strict';

const express = require('express');
const cors = require('cors');
const { usersRouter } = require('./routes/users.router');
const { expensesRouter } = require('./routes/expenses.router');

const createServer = () => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/users', usersRouter);
  app.use('/expenses', expensesRouter);

  app.use((req, res) => {
    res.status(404).send({ message: 'Not found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
      res.status(400).send({ message: 'Request body is not a valid JSON' });

      return;
    }

    res.status(500).send({ message: 'Something went wrong' });
  });

  return app;
};

module.exports = {
  createServer,
};
