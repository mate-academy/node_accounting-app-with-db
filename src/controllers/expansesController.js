const { Op } = require('sequelize');
const {
  getAllExpenses,
  getExpenseByUserId,
  postNewExpense,
  deleteExpense,
  updateExpense,
  getExpenseById,
} = require('../services/expensesService.js');
const { User } = require('../models/User.model.js');

async function getExpensesController(req, res) {
  try {
    const { userId, from, to, categories } = req.query;

    const where = {};

    if (userId) {
      where.userId = userId;
    }

    if (from || to) {
      where.spentAt = {};

      if (from) {
        where.spentAt[Op.gte] = new Date(from);
      }

      if (to) {
        where.spentAt[Op.lte] = new Date(to);
      }
    }

    if (categories) {
      where.category = {
        [Op.in]: categories.split(',').map((category) => category.trim()),
      };
    }

    const expenses = await getAllExpenses({ where });

    return res.status(200).json(expenses);
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
}

async function getExpenseController(req, res) {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: 'Id is required',
    });
  }

  try {
    const expense = await getExpenseById(id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.status(200).json(expense);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

async function getExpenseByUserIdController(req, res) {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: 'Id is required',
    });
  }

  try {
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    const expense = getExpenseByUserId(id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.status(200).json(expense);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

async function addNewExpenseController(req, res) {
  const expensesDate = req.body;

  if (!expensesDate) {
    return res.status(400).json({
      message: 'Request body is required',
    });
  }

  const { userId, spentAt, title, amount } = expensesDate;

  if (userId === undefined || !spentAt || !title || amount === undefined) {
    return res.status(400).json({
      message: 'Reqiured fields are misasing',
    });
  }

  const user = await User.findByPk(userId);

  if (!user) {
    return res.status(400).json({
      message: 'User not found',
    });
  }

  const newExpense = await postNewExpense(expensesDate);

  return res.status(201).json(newExpense);
}

async function deleteExpenseController(req, res) {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: 'Id is required',
    });
  }

  const expenseToDelete = await deleteExpense(id);

  if (!expenseToDelete) {
    return res.status(404).json({
      message: 'expense not found',
    });
  }

  res.status(204).send();
}

async function updateExpenseController(req, res) {
  const { id } = req.params;
  const newExpenseDate = req.body;

  if (!newExpenseDate) {
    return res.status(400).json({
      message: 'Request body is required',
    });
  }

  if (!id) {
    return res.status(400).json({
      message: 'Id is required',
    });
  }

  const expense = await getExpenseById(id);

  if (!expense) {
    return res.status(404).json({
      message: 'Expense not found',
    });
  }

  if (Object.keys(newExpenseDate).length === 0) {
    return res.status(400).json({
      message: 'No data provided',
    });
  }

  const updatedExpense = await updateExpense(id, newExpenseDate);

  if (!updatedExpense) {
    return res.status(404).json({
      message: 'Expense not found',
    });
  }

  return res.status(200).json(updatedExpense);
}

module.exports = {
  getExpensesController,
  getExpenseByUserIdController,
  addNewExpenseController,
  deleteExpenseController,
  updateExpenseController,
  getExpenseController,
};
