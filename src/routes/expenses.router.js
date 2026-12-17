'use strict';

const express = require('express');
const expensesController = require('../controllers/expenses.controller');
const { catchError } = require('../utils/catchError');

const expensesRouter = express.Router();

expensesRouter.get('/', catchError(expensesController.getAll));
expensesRouter.get('/:id', catchError(expensesController.getOne));
expensesRouter.post('/', catchError(expensesController.create));
expensesRouter.patch('/:id', catchError(expensesController.update));
expensesRouter.delete('/:id', catchError(expensesController.remove));

module.exports = {
  expensesRouter,
};
