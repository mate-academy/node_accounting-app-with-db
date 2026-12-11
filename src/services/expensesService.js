const { Expense } = require('../models/Expense.model');

function getAllExpenses(option = {}) {
  return Expense.findAll(option);
}

function getExpenseById(id) {
  return Expense.findByPk(id);
}

function getExpenseByUserId(userId) {
  return Expense.findAll({
    where: { userId },
  });
}

function postNewExpense(expenseData) {
  return Expense.create(expenseData);
}

function deleteExpense(id) {
  return Expense.destroy({
    where: { id },
  });
}

async function updateExpense(id, newExpenseData) {
  const [updatedExpense] = await Expense.update(newExpenseData, {
    where: { id },
  });

  if (!updatedExpense) {
    return null;
  }

  return getExpenseById(id);
}

module.exports = {
  getAllExpenses,
  getExpenseByUserId,
  postNewExpense,
  deleteExpense,
  updateExpense,
  getExpenseById,
};
