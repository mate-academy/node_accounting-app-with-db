'use strict';

const express = require('express');
const usersRoutes = require('./routes/usersRoutes.js');
const cors = require('cors');
const expansesRouter = require('./routes/expansesRoutes.js');

function createServer() {
  const server = express();

  server.use(cors());
  server.use(express.json());

  server.locals.users = [];
  server.locals.expenses = [];

  server.use('/users', usersRoutes);
  server.use('/expenses', expansesRouter);

  server.on('error', () => {});

  return server;
}

module.exports = {
  createServer,
};
