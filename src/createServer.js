'use strict';

const express = require('express');
const { User, Expense } = require('./models/models').models;

function createServer() {
  const app = express();

  app.use(express.json());

  app.post('/users', async (req, res) => {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        error: 'Name is required',
      });
    }

    const user = await User.create({ name });

    res.status(201).json(user);
  });

  app.get('/users', async (req, res) => {
    const users = await User.findAll();

    res.json(users);
  });

  app.get('/users/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      });
    }

    res.json(user);
  });

  app.patch('/users/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      });
    }

    await user.update(req.body, { silent: true });

    res.json(user);
  });

  app.delete('/users/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      });
    }

    await user.destroy();

    res.sendStatus(204);
  });

  app.post('/expenses', async (req, res) => {
    const { spentAt, title, amount, userId, category, note } = req.body;

    if (
      !spentAt ||
      !title ||
      amount === undefined ||
      amount === null ||
      !userId
    ) {
      return res.status(400).json({
        error: 'Required fields are missing',
      });
    }

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(400).json({
        error: 'User not found',
      });
    }

    const expense = await Expense.create({
      spentAt,
      title,
      amount,
      userId,
      category,
      note,
    });

    const result = expense.get({ plain: true });

    delete result.createdAt;
    delete result.updatedAt;

    res.status(201).json(result);
  });

  app.get('/expenses', async (req, res) => {
    const { userId, from, to, categories } = req.query;

    let expenses = await Expense.findAll();

    if (userId) {
      expenses = expenses.filter(
        (expense) => String(expense.userId) === String(userId),
      );
    }

    if (from) {
      expenses = expenses.filter(
        (expense) => new Date(expense.spentAt) >= new Date(from),
      );
    }

    if (to) {
      expenses = expenses.filter(
        (expense) => new Date(expense.spentAt) <= new Date(to),
      );
    }

    if (categories) {
      const categoryList = categories.split(',');

      expenses = expenses.filter((expense) => {
        return categoryList.includes(expense.category);
      });
    }

    expenses = expenses.map((expense) => {
      const result = expense.get({ plain: true });

      delete result.createdAt;
      delete result.updatedAt;

      return result;
    });

    res.json(expenses);
  });

  app.get('/expenses/:id', async (req, res) => {
    const expense = await Expense.findByPk(req.params.id);

    if (!expense) {
      return res.status(404).json({
        error: 'Expense not found',
      });
    }

    const result = expense.get({ plain: true });

    delete result.createdAt;
    delete result.updatedAt;

    res.json(result);
  });

  app.patch('/expenses/:id', async (req, res) => {
    const expense = await Expense.findByPk(req.params.id);

    if (!expense) {
      return res.status(404).json({
        error: 'Expense not found',
      });
    }

    await expense.update(req.body);

    const result = expense.get({ plain: true });

    delete result.createdAt;
    delete result.updatedAt;

    res.json(result);
  });

  app.delete('/expenses/:id', async (req, res) => {
    const expense = await Expense.findByPk(req.params.id);

    if (!expense) {
      return res.status(404).json({
        error: 'Expense not found',
      });
    }

    await expense.destroy();

    res.sendStatus(204);
  });

  return app;
}

module.exports = {
  createServer,
};
