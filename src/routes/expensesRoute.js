'use strict';

const express = require('express');
const {
  getAllExp,
  createExp,
  getOneExp,
  deleteExp,
  updateExp,
} = require('../controllers/expensesController');

const expensesRoute = express.Router();

expensesRoute.get('/', getAllExp);
expensesRoute.post('/', createExp);
expensesRoute.get('/:id', getOneExp);
expensesRoute.delete('/:id', deleteExp);
expensesRoute.patch('/:id', updateExp);

module.exports = expensesRoute;
