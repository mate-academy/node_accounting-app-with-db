'use strict';

const express = require('express');
const {
  models: { User, Expense },
} = require('./models/models');
const { Op } = require('sequelize');

const EDITABLE_FIELDS = [
  'userId',
  'spentAt',
  'title',
  'amount',
  'category',
  'note',
];

const createServer = () => {
  const app = express();

  app.use(express.json());

  app.post('/users', async (req, res) => {
    const { name } = req.body;

    if (!name) {
      res.status(400);
      res.json({ message: 'Name is required' });

      return;
    }

    const user = await User.create({ name });

    res.status(201);
    res.json(user);
  });

  app.get('/users', async (req, res) => {
    const users = await User.findAll();

    res.json(users);
  });

  app.get('/users/:id', async (req, res) => {
    const userId = req.params.id;
    const user = await User.findByPk(userId);

    if (!user) {
      res.status(404);
      res.json({ message: 'User not found' });

      return;
    }

    res.json(user);
  });

  app.patch('/users/:id', async (req, res) => {
    const userId = req.params.id;
    const user = await User.findByPk(userId);

    if (!user) {
      res.status(404);
      res.json({ message: 'User not found' });

      return;
    }

    const { name } = req.body;

    if (!name) {
      res.status(400);
      res.json({ message: 'Name is required' });

      return;
    }

    await user.update({ name });
    res.json(user);
  });

  app.delete('/users/:id', async (req, res) => {
    const userId = req.params.id;
    const user = await User.findByPk(userId);

    if (!user) {
      res.status(404);
      res.json({ message: 'User not found' });

      return;
    }

    await user.destroy();
    res.sendStatus(204);
  });

  app.post('/expenses', async (req, res) => {
    const { userId, spentAt, title, amount, category, note } = req.body;

    if (!userId || !spentAt || !title || amount === undefined) {
      res.status(400);
      res.json({ message: 'Missing required fields' });

      return;
    }

    const user = await User.findByPk(userId);

    if (!user) {
      res.status(400);
      res.json({ message: 'User not found' });

      return;
    }

    const expense = await Expense.create({
      userId,
      spentAt,
      title,
      amount,
      category,
      note,
    });

    res.status(201);
    res.json(expense);
  });

  app.get('/expenses', async (req, res) => {
    const { userId, categories, from, to } = req.query;
    const where = {};

    if (userId) {
      where.userId = userId;
    }

    if (categories) {
      const categoryList = categories.split(',');

      where.category = { [Op.in]: categoryList };
    }

    if (from || to) {
      where.spentAt = {};

      if (from) {
        where.spentAt[Op.gte] = from;
      }

      if (to) {
        where.spentAt[Op.lte] = to;
      }
    }

    const expenses = await Expense.findAll({ where, order: [['id', 'ASC']] });

    res.json(expenses);
  });

  app.get('/expenses/:id', async (req, res) => {
    const expenseId = req.params.id;
    const expense = await Expense.findByPk(expenseId);

    if (!expense) {
      res.status(404);
      res.json({ message: 'Expense not found' });

      return;
    }

    res.json(expense);
  });

  app.patch('/expenses/:id', async (req, res) => {
    const expenseId = req.params.id;
    const expense = await Expense.findByPk(expenseId);

    if (!expense) {
      res.status(404);
      res.json({ message: 'Expense not found' });

      return;
    }

    if (req.body.userId !== undefined) {
      const user = await User.findByPk(req.body.userId);

      if (!user) {
        res.status(400);
        res.json({ message: 'User not found' });

        return;
      }
    }

    const updates = {};

    EDITABLE_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    await expense.update(updates);

    res.json(expense);
  });

  app.delete('/expenses/:id', async (req, res) => {
    const expenseId = req.params.id;
    const expense = await Expense.findByPk(expenseId);

    if (!expense) {
      res.status(404);
      res.json({ message: 'Expense not found' });

      return;
    }

    await expense.destroy();
    res.sendStatus(204);
  });

  return app;
};

module.exports = {
  createServer,
};
