'use strict';

const catchError = (action) => async (req, res, next) => {
  try {
    await action(req, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  catchError,
};
