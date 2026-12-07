'use strict';

const express = require('express');
const {
  getAllUsers,
  createUser,
  getUser,
  deleteUser,
  updateUser,
} = require('../controllers/usersController');

const usersRoute = express.Router();

usersRoute.get('/', getAllUsers);
usersRoute.post('/', createUser);
usersRoute.get('/:id', getUser);
usersRoute.delete('/:id', deleteUser);
usersRoute.patch('/:id', updateUser);

module.exports = usersRoute;
