'use strict';

const usersService = require('../services/users.service');
const { isUuid, isNonEmptyString } = require('../utils/validation');

const NOT_FOUND = { message: 'User not found' };
const INVALID_NAME = { message: '"name" is required' };

const getAll = async (req, res) => {
  res.send(await usersService.getAll());
};

const getOne = async (req, res) => {
  const { id } = req.params;
  const user = isUuid(id) ? await usersService.getById(id) : null;

  if (!user) {
    res.status(404).send(NOT_FOUND);

    return;
  }

  res.send(user);
};

const create = async (req, res) => {
  const name = req.body?.name;

  if (!isNonEmptyString(name)) {
    res.status(400).send(INVALID_NAME);

    return;
  }

  res.status(201).send(await usersService.create(name.trim()));
};

const update = async (req, res) => {
  const { id } = req.params;
  const user = isUuid(id) ? await usersService.getById(id) : null;

  if (!user) {
    res.status(404).send(NOT_FOUND);

    return;
  }

  const name = req.body?.name;

  if (!isNonEmptyString(name)) {
    res.status(400).send(INVALID_NAME);

    return;
  }

  res.send(await usersService.update(id, name.trim()));
};

const remove = async (req, res) => {
  const { id } = req.params;
  const isRemoved = isUuid(id) && (await usersService.remove(id));

  if (!isRemoved) {
    res.status(404).send(NOT_FOUND);

    return;
  }

  res.sendStatus(204);
};

module.exports = {
  getAll,
  getOne,
  create,
  update,
  remove,
};
