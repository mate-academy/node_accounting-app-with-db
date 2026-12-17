/* eslint-disable no-console */

'use strict';

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);

    return;
  }

  const status = error.status || 500;

  if (status === 500) {
    console.error(error);
  }

  res.status(status).json({
    error: status === 500 ? 'Internal server error' : 'Invalid request body',
  });
};

module.exports = {
  errorHandler,
};
