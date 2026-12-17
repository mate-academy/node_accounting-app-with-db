'use strict';

const expensesService = require('../services/expenses.service');
const usersService = require('../services/users.service');
const { isId } = require('../utils/validation');
const {
  parseNewExpense,
  parseExpenseUpdate,
  parseFilters,
} = require('../utils/parseExpense');

const NOT_FOUND = { message: 'Expense not found' };
const USER_NOT_FOUND = { errors: ['User not found'] };

const getAll = async (req, res) => {
  const { filters, errors } = parseFilters(req.query);

  if (errors.length) {
    res.status(400).send({ errors });

    return;
  }

  res.send(await expensesService.getAll(filters));
};

const getOne = async (req, res) => {
  const { id } = req.params;
  const expense = isId(id) ? await expensesService.getById(id) : null;

  if (!expense) {
    res.status(404).send(NOT_FOUND);

    return;
  }

  res.send(expense);
};

const create = async (req, res) => {
  const { data, errors } = parseNewExpense(req.body);

  if (errors.length) {
    res.status(400).send({ errors });

    return;
  }

  if (!(await usersService.getById(data.userId))) {
    res.status(400).send(USER_NOT_FOUND);

    return;
  }

  res.status(201).send(await expensesService.create(data));
};

const update = async (req, res) => {
  const { id } = req.params;
  const expense = isId(id) ? await expensesService.getById(id) : null;

  if (!expense) {
    res.status(404).send(NOT_FOUND);

    return;
  }

  const { data, errors } = parseExpenseUpdate(req.body);

  if (errors.length) {
    res.status(400).send({ errors });

    return;
  }

  if (data.userId && !(await usersService.getById(data.userId))) {
    res.status(400).send(USER_NOT_FOUND);

    return;
  }

  res.send(await expensesService.update(id, data));
};

const remove = async (req, res) => {
  const { id } = req.params;
  const isRemoved = isId(id) && (await expensesService.remove(id));

  if (!isRemoved) {
    res.status(404).send(NOT_FOUND);

    return;
  }

  res.sendStatus(204);
};

module.exports = {
  getAll,
  getOne,
  create,
  update,
  remove,
};
