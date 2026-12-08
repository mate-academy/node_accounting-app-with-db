'use strict';

const { getOneUser } = require('../services/usersService');
const { Expense } = require('../models/Expense.model');
const { Op } = require('sequelize');

const getExpenses = (userId, category, from, to) => {
  const where = {};

  if (userId !== undefined) {
    where.userId = userId;
  }

  if (category !== undefined) {
    where.category = category;
  }

  if (from !== undefined || to !== undefined) {
    where.spentAt = {};

    if (from !== undefined) {
      where.spentAt[Op.gte] = from;
    }

    if (to !== undefined) {
      where.spentAt[Op.lte] = to;
    }
  }

  return Expense.findAll({ where });
};

const createExpense = async ({
  userId,
  spentAt,
  title,
  amount,
  category,
  note,
}) => {
  if (!(await getOneUser(userId))) {
    return;
  }

  return Expense.create({
    userId,
    spentAt,
    title,
    amount,
    category,
    note,
  });
};

const getOneExpense = (expId) => {
  return Expense.findByPk(expId);
};

const removeExpense = (expId) => {
  return Expense.destroy({ where: { id: expId } });
};

const updateExpense = async (
  expId,
  { spentAt, title, amount, category, note },
) => {
  const result = await Expense.update(
    {
      spentAt,
      title,
      amount,
      category,
      note,
    },
    { where: { id: expId } },
  );

  if (result[0] === 0) {
    return;
  }

  return Expense.findByPk(expId);
};

module.exports = {
  getExpenses,
  createExpense,
  getOneExpense,
  removeExpense,
  updateExpense,
};
