'use strict';

const { Op } = require('sequelize');
const {
  models: { Expense },
} = require('../models/models');

const getAll = ({ userId, categories = [], from, to } = {}) => {
  const where = {};

  if (userId) {
    where.userId = userId;
  }

  if (categories.length) {
    where.category = { [Op.in]: categories };
  }

  if (from || to) {
    where.spentAt = {};

    if (from) {
      where.spentAt[Op.gte] = from;
    }

    if (to) {
      where.spentAt[Op.lte] = to;
    }
  }

  return Expense.findAll({
    where,
    order: [['id', 'ASC']],
  });
};

const getById = (id) => Expense.findByPk(id);

const create = (data) => Expense.create(data);

const update = async (id, data) => {
  const [, [expense]] = await Expense.update(data, {
    where: { id },
    returning: true,
  });

  return expense || null;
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
