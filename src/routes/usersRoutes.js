const express = require('express');
const {
  getUsers,
  getUser,
  addNewUser,
  deleteUserController,
  patchUserController,
} = require('../controllers/usersController.js');

const usersRouter = express.Router();

usersRouter.get('/', getUsers);
usersRouter.get('/:id', getUser);
usersRouter.post('/', addNewUser);
usersRouter.delete('/:id', deleteUserController);
usersRouter.patch('/:id', patchUserController);

module.exports = usersRouter;
