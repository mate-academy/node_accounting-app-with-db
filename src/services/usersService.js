const { User } = require('../models/User.model');

function getAllUsers() {
  return User.findAll();
}

function getUsersById(id) {
  return User.findByPk(id);
}

function postNewUser(name) {
  return User.create({ name });
}

function deleteUser(id) {
  return User.destroy({
    where: { id },
  });
}

async function patchUser(id, newName) {
  const [user] = await User.update(
    { name: newName },
    {
      where: { id },
    },
  );

  if (!user) {
    return null;
  }

  return User.findByPk(id);
}

module.exports = {
  getAllUsers,
  getUsersById,
  postNewUser,
  deleteUser,
  patchUser,
};
