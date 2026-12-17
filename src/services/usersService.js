'use strict';

const {
  models: { User },
} = require('../models/models');

const getAll = () => {
  return User.findAll();
};

const getById = (id) => {
  return User.findByPk(id);
};

const create = (name) => {
  return User.create({ name });
};

const update = async (id, name) => {
  const user = await getById(id);

  if (!user) {
    return null;
  }

  return user.update({ name });
};

const remove = async (id) => {
  const deletedCount = await User.destroy({ where: { id } });

  return deletedCount > 0;
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
