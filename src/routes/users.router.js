'use strict';

const express = require('express');
const usersController = require('../controllers/users.controller');
const { catchError } = require('../utils/catchError');

const usersRouter = express.Router();

usersRouter.get('/', catchError(usersController.getAll));
usersRouter.get('/:id', catchError(usersController.getOne));
usersRouter.post('/', catchError(usersController.create));
usersRouter.patch('/:id', catchError(usersController.update));
usersRouter.delete('/:id', catchError(usersController.remove));

module.exports = {
  usersRouter,
};
