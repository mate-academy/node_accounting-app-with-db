/* eslint-disable no-console */

'use strict';

const { createServer } = require('./createServer');
const { sequelize } = require('./db');

async function start() {
  const app = createServer();

  // Creates missing tables without erasing the existing data
  await sequelize.sync();

  app.listen(5700, () => {
    console.log('Server is running on localhost:5700');
  });
}

start().catch((error) => {
  console.error('Unable to start the server:', error);
  process.exit(1);
});
