'use strict';

const expensesService = require('../services/expensesService');
const {
  isUuid,
  isIntegerId,
  isDateString,
  expenseValidators,
} = require('../utils/validators');

const REQUIRED_FIELDS = ['spentAt', 'title', 'amount'];

const sendBadRequest = (res, error) => {
  res.status(400).json({ error });
};

const sendNotFound = (res) => {
  res.status(404).json({ error: 'Expense not found' });
};

const findInvalidField = (data) => {
  return Object.keys(data).find((key) => !expenseValidators[key](data[key]));
};

// Keeps only the expense fields that were actually sent
const pickExpenseFields = (body) => {
  const entries = Object.keys(expenseValidators)
    .filter((key) => body[key] !== undefined)
    .map((key) => [key, body[key]]);

  return Object.fromEntries(entries);
};

// Accepts "a,b" as well as repeated "categories" parameters
const parseCategories = (categories = []) => {
  const values = [].concat(categories);

  if (!values.every((value) => typeof value === 'string')) {
    return null;
  }

  return values
    .flatMap((value) => value.split(','))
    .map((value) => value.trim())
    .filter(Boolean);
};

const getAll = async (req, res) => {
  const { userId, from, to } = req.query;
  const categories = parseCategories(req.query.categories);

  if (userId !== undefined && !isUuid(userId)) {
    sendBadRequest(res, 'Invalid user ID');

    return;
  }

  if (categories === null) {
    sendBadRequest(res, 'Invalid categories');

    return;
  }

  const hasInvalidDate = [from, to].some(
    (date) => date !== undefined && !isDateString(date),
  );

  if (hasInvalidDate) {
    sendBadRequest(res, 'Invalid date range');

    return;
  }

  const expenses = await expensesService.getAll({
    userId,
    categories,
    from,
    to,
  });

  res.status(200).json(expenses);
};

const getById = async (req, res) => {
  const { id } = req.params;

  if (!isIntegerId(id)) {
    sendBadRequest(res, 'Invalid expense ID');

    return;
  }

  const expense = await expensesService.getById(id);

  if (!expense) {
    sendNotFound(res);

    return;
  }

  res.status(200).json(expense);
};

const create = async (req, res) => {
  const { userId } = req.body;
  const fields = pickExpenseFields(req.body);
  const isMissingField = REQUIRED_FIELDS.some(
    (key) => fields[key] === undefined,
  );

  if (userId === undefined || isMissingField) {
    sendBadRequest(res, 'One or more required fields are missing');

    return;
  }

  if (!isUuid(userId)) {
    sendBadRequest(res, 'Invalid user ID');

    return;
  }

  const invalidField = findInvalidField(fields);

  if (invalidField) {
    sendBadRequest(res, `Invalid field: ${invalidField}`);

    return;
  }

  const expense = await expensesService.create({
    category: null,
    note: null,
    ...fields,
    userId,
  });

  if (!expense) {
    sendBadRequest(res, 'User not found');

    return;
  }

  res.status(201).json(expense);
};

const update = async (req, res) => {
  const { id } = req.params;

  if (!isIntegerId(id)) {
    sendBadRequest(res, 'Invalid expense ID');

    return;
  }

  const changes = pickExpenseFields(req.body);

  if (Object.keys(changes).length === 0) {
    sendBadRequest(res, 'At least one field is required');

    return;
  }

  const invalidField = findInvalidField(changes);

  if (invalidField) {
    sendBadRequest(res, `Invalid field: ${invalidField}`);

    return;
  }

  const expense = await expensesService.update(id, changes);

  if (!expense) {
    sendNotFound(res);

    return;
  }

  res.status(200).json(expense);
};

const remove = async (req, res) => {
  const { id } = req.params;

  if (!isIntegerId(id)) {
    sendBadRequest(res, 'Invalid expense ID');

    return;
  }

  const isDeleted = await expensesService.remove(id);

  if (!isDeleted) {
    sendNotFound(res);

    return;
  }

  res.status(204).end();
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
