'use strict';

const { User } = require('../models/User.model');

const getAll = async () => {
  const users = await User.findAll();

  return users;
};

const createOneUser = (userName) => {
  return User.create({ name: userName });
};

const getOneUser = (userId) => {
  return User.findByPk(userId);
};

const removeUser = (userId) => {
  return User.destroy({ where: { id: userId } });
};

const changeUser = async (userId, userName) => {
  const user = await getOneUser(userId);

  if (!user) {
    return null;
  }

  return user.update({ name: userName });
};

module.exports = {
  getAll,
  createOneUser,
  getOneUser,
  removeUser,
  changeUser,
};
