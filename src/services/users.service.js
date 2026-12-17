'use strict';

const { sequelize } = require('../db');
const {
  models: { User, Expense },
} = require('../models/models');

const getAll = () => User.findAll();

const getById = (id) => User.findByPk(id);

const create = (name) => User.create({ name });

const update = async (id, name) => {
  const [, [user]] = await User.update(
    { name },
    {
      where: { id },
      returning: true,
    },
  );

  return user || null;
};

const remove = (id) =>
  sequelize.transaction(async (transaction) => {
    await Expense.destroy({
      where: { userId: id },
      transaction,
    });

    const deletedCount = await User.destroy({
      where: { id },
      transaction,
    });

    return deletedCount > 0;
  });

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
