'use strict';

const usersServices = require('../services/usersService');

const getAllUsers = async (req, res) => {
  const users = await usersServices.getAll();

  res.json(users);
};

const createUser = async (req, res) => {
  const userName = req.body?.name;

  if (typeof userName !== 'string') {
    res.sendStatus(400);

    return;
  }

  const newUser = await usersServices.createOneUser(userName);

  res.status(201).json(newUser);
};

const getUser = async (req, res) => {
  const userId = req.params.id;

  // if (Number.isNaN(userId)) {
  //   res.sendStatus(400);

  //   return;
  // }

  const user = await usersServices.getOneUser(userId);

  if (!user) {
    res.sendStatus(404);

    return;
  }

  res.json(user);
};

const deleteUser = async (req, res) => {
  const userId = req.params.id;

  // if (Number.isNaN(userId)) {
  //   res.sendStatus(404);

  //   return;
  // }

  const deleteCount = await usersServices.removeUser(userId);

  if (deleteCount === 0) {
    res.sendStatus(404);

    return;
  }

  res.sendStatus(204);
};

const updateUser = async (req, res) => {
  const userId = req.params.id;
  const userName = req.body?.name;

  if (typeof userName !== 'string') {
    res.sendStatus(400);

    return;
  }

  // if (Number.isNaN(userId)) {
  //   res.sendStatus(404);

  //   return;
  // }

  const updated = await usersServices.changeUser(userId, userName);

  if (updated[0] === 0) {
    res.sendStatus(404);

    return;
  }

  const user = await usersServices.getOneUser(userId);

  res.json(user);
};

module.exports = {
  getAllUsers,
  createUser,
  getUser,
  deleteUser,
  updateUser,
};
