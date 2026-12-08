'use strict';

const expensesService = require('../services/expensesService');
const { getOneUser } = require('../services/usersService');

const isValid = (exp) => {
  if (!exp) {
    return false;
  }

  if (!Number.isInteger(exp.amount)) {
    return false;
  }

  if (typeof exp.spentAt !== 'string' || typeof exp.title !== 'string') {
    return false;
  }

  if (exp.title.trim().length === 0) {
    return false;
  }

  const dateField = new Date(exp.spentAt);

  if (Number.isNaN(dateField.getTime())) {
    return false;
  }

  if (
    exp.note !== undefined &&
    exp.note !== null &&
    typeof exp.note !== 'string'
  ) {
    return false;
  }

  if (exp.category !== undefined && typeof exp.category !== 'string') {
    return false;
  }

  return true;
};

const getAllExp = async (req, res) => {
  let { userId, categories, from, to } = req.query;
  const user = await getOneUser(userId);

  if (userId !== undefined && !user) {
    userId = undefined;
    res.status(404).json({ message: 'Not found' });

    return;
  }

  if (typeof categories === 'string') {
    categories = categories.split(',');
  }

  if (from !== undefined) {
    from = new Date(from);

    if (Number.isNaN(from.getTime())) {
      from = undefined;
    }
  }

  if (to !== undefined) {
    to = new Date(to);

    if (Number.isNaN(to.getTime())) {
      to = undefined;
    }
  }

  const expenses = await expensesService.getExpenses(
    userId,
    categories,
    from,
    to,
  );

  res.json(expenses);
};

const createExp = async (req, res) => {
  const newExp = req.body;

  if (!isValid(newExp)) {
    res.status(400).json({ message: 'Bad request' });

    return;
  }

  const createdExpense = await expensesService.createExpense(newExp);

  if (!createdExpense) {
    res.status(400).json({ message: 'Bad request' });

    return;
  }

  res.status(201).json(createdExpense);
};

const getOneExp = async (req, res) => {
  const expId = Number(req.params.id);

  if (Number.isNaN(expId)) {
    res.status(400).json({ message: 'Bad request' });

    return;
  }

  const expense = await expensesService.getOneExpense(expId);

  if (!expense) {
    res.status(404).json({ message: 'Not found' });

    return;
  }

  res.json(expense);
};

const deleteExp = async (req, res) => {
  const expId = Number(req.params.id);

  if (Number.isNaN(expId)) {
    res.status(404).json({ message: 'Not found' });

    return;
  }

  const expenseCount = await expensesService.removeExpense(expId);

  if (expenseCount === 0) {
    res.status(404).json({ message: 'Not found' });

    return;
  }

  res.sendStatus(204);
};

const updateExp = async (req, res) => {
  const expId = Number(req.params.id);
  const newExp = req.body;

  if (Number.isNaN(expId)) {
    res.status(400).json({ message: 'Bad request' });

    return;
  }

  if (!newExp || Array.isArray(newExp)) {
    res.status(400).json({ message: 'Bad request' });

    return;
  }

  const expToUpdate = await expensesService.getOneExpense(expId);

  if (!expToUpdate) {
    res.status(404).json({ message: 'Not found' });

    return;
  }

  const current = expToUpdate.toJSON();

  const changedExpense = {
    ...current,
    spentAt: current.spentAt.toISOString(),
    amount: Number(current.amount),
    ...newExp,
  };

  if (!isValid(changedExpense)) {
    res.status(400).json({ message: 'Bad request' });

    return;
  }

  const updated = await expensesService.updateExpense(expId, changedExpense);

  if (!updated) {
    res.status(404).json({ message: 'Not found' });

    return;
  }

  res.json(updated);
};

module.exports = {
  getAllExp,
  createExp,
  getOneExp,
  deleteExp,
  updateExp,
};
