'use strict';

const { Op } = require('sequelize');
const {
  models: { Expense, User },
} = require('../models/models');

const getAll = ({ userId, categories, from, to }) => {
  const where = {};

  if (userId) {
    where.userId = userId;
  }

  if (categories.length > 0) {
    where.category = { [Op.in]: categories };
  }

  if (from || to) {
    where.spentAt = {};

    if (from) {
      where.spentAt[Op.gte] = new Date(from);
    }

    if (to) {
      where.spentAt[Op.lte] = new Date(to);
    }
  }

  return Expense.findAll({ where, order: [['id', 'ASC']] });
};

const getById = (id) => {
  return Expense.findByPk(id);
};

const create = async (data) => {
  const user = await User.findByPk(data.userId);

  if (!user) {
    return null;
  }

  return Expense.create(data);
};

const update = async (id, changes) => {
  const expense = await getById(id);

  if (!expense) {
    return null;
  }

  return expense.update(changes);
};

const remove = async (id) => {
  const deletedCount = await Expense.destroy({ where: { id } });

  return deletedCount > 0;
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
