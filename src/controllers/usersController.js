'use strict';

const usersServices = require('../services/usersService');

const getAllUsers = async (req, res) => {
  const users = await usersServices.getAll();

  res.json(users);
};

const createUser = async (req, res) => {
  const userName = req.body?.name;

  if (typeof userName !== 'string') {
    res.status(400).json({ message: 'Bad request' });

    return;
  }

  const newUser = await usersServices.createOneUser(userName);

  res.status(201).json(newUser);
};

const getUser = async (req, res) => {
  const userId = req.params.id;
  const user = await usersServices.getOneUser(userId);

  if (!user) {
    res.status(404).json({ message: 'Not found' });

    return;
  }

  res.json(user);
};

const deleteUser = async (req, res) => {
  const userId = req.params.id;
  const deleteCount = await usersServices.removeUser(userId);

  if (deleteCount === 0) {
    res.status(404).json({ message: 'Not found' });

    return;
  }

  res.sendStatus(204);
};

const updateUser = async (req, res) => {
  const userId = req.params.id;
  const userName = req.body?.name;

  if (typeof userName !== 'string') {
    res.status(400).json({ message: 'Bad request' });

    return;
  }

  const updatedUser = await usersServices.changeUser(userId, userName);

  if (!updatedUser) {
    res.status(404).json({ message: 'Not found' });

    return;
  }

  res.json(updatedUser);
};

module.exports = {
  getAllUsers,
  createUser,
  getUser,
  deleteUser,
  updateUser,
};
