'use strict';

const usersService = require('../services/usersService');
const { isUuid, isNonEmptyString } = require('../utils/validators');

const sendInvalidId = (res) => {
  res.status(400).json({ error: 'Invalid user ID' });
};

const sendInvalidName = (res) => {
  res.status(400).json({ error: 'A valid name is required' });
};

const sendNotFound = (res) => {
  res.status(404).json({ error: 'User not found' });
};

const getAll = async (req, res) => {
  const users = await usersService.getAll();

  res.status(200).json(users);
};

const getById = async (req, res) => {
  const { id } = req.params;

  if (!isUuid(id)) {
    sendInvalidId(res);

    return;
  }

  const user = await usersService.getById(id);

  if (!user) {
    sendNotFound(res);

    return;
  }

  res.status(200).json(user);
};

const create = async (req, res) => {
  const { name } = req.body;

  if (!isNonEmptyString(name)) {
    sendInvalidName(res);

    return;
  }

  const user = await usersService.create(name);

  res.status(201).json(user);
};

const update = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (!isUuid(id)) {
    sendInvalidId(res);

    return;
  }

  if (!isNonEmptyString(name)) {
    sendInvalidName(res);

    return;
  }

  const user = await usersService.update(id, name);

  if (!user) {
    sendNotFound(res);

    return;
  }

  res.status(200).json(user);
};

const remove = async (req, res) => {
  const { id } = req.params;

  if (!isUuid(id)) {
    sendInvalidId(res);

    return;
  }

  const isDeleted = await usersService.remove(id);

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
