const {
  getAllUsers,
  getUsersById,
  postNewUser,
  deleteUser,
  patchUser,
} = require('../services/usersService.js');

async function getUsers(req, res) {
  const users = await getAllUsers();

  res.status(200).json(users);
}

async function getUser(req, res) {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: 'Id is required',
    });
  }

  try {
    const user = await getUsersById(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(user);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

async function addNewUser(req, res) {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({
      message: 'Name is required',
    });
  }

  try {
    const newUser = await postNewUser(name);

    if (!newUser) {
      return res.status(500).json({ message: 'Server error' });
    }

    return res.status(201).json(newUser);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

async function deleteUserController(req, res) {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: 'Id is required',
    });
  }

  try {
    const userToDelete = await deleteUser(id);

    if (!userToDelete) {
      return res.status(404).json({
        message: 'User not found',
      });
    }
    res.status(204).send();
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

async function patchUserController(req, res) {
  const { id } = req.params;
  const { name } = req.body;

  if (!id) {
    return res.status(400).json({
      message: 'Id is required',
    });
  }

  if (!name) {
    return res.status(400).json({
      message: 'New name is required',
    });
  }

  try {
    const updatedUser = await patchUser(id, name);

    if (!updatedUser) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    return res.status(200).json(updatedUser);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

module.exports = {
  getUsers,
  getUser,
  addNewUser,
  deleteUserController,
  patchUserController,
};
