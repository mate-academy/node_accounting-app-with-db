'use strict';

const { Op } = require('sequelize');

const express = require('express');

const {
  models: { User, Expense },
} = require('./models/models');

function createServer() {
  const app = express();

  app.use(express.json());

  app.get('/users', async (req, res) => {
    const allUsers = await User.findAll();

    res.status(200).send(allUsers);
  });

  app.post('/users', async (req, res) => {
    const { name } = req.body || {};

    if (!name) {
      return res.status(400).send({ error: 'Name is required' });
    }

    const newUser = await User.create({ name });

    res.status(201).send(newUser);
  });

  app.get('/users/:id', async (req, res) => {
    const id = req.params.id;

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }

    res.status(200).send(user);
  });

  app.patch('/users/:id', async (req, res) => {
    const { name } = req.body || {};
    const id = req.params.id;

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }

    if (!name) {
      return res.status(400).send({ error: 'Name is required' });
    }

    await user.update({ name });

    res.status(200).send(user);
  });

  app.delete('/users/:id', async (req, res) => {
    const id = req.params.id;

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }

    await user.destroy();
    res.status(204).end();
  });

  app.get('/expenses', async (req, res) => {
    const { userId, categories, from, to } = req.query;

    const query = {};

    if (userId) {
      query.userId = userId;
    }

    if (categories?.length) {
      query.category = {
        [Op.in]: categories.split(','),
      };
    }

    if (from || to) {
      query.spentAt = {};

      if (from) {
        query.spentAt[Op.gte] = from;
      }

      if (to) {
        query.spentAt[Op.lte] = to;
      }
    }

    const filteredExpenses = await Expense.findAll({
      where: query,
    });

    res.status(200).send(filteredExpenses);
  });

  app.post('/expenses', async (req, res) => {
    const { userId, spentAt, title, amount, category, note } = req.body || {};

    if (!userId) {
      return res.status(400).send({ error: 'User ID is required' });
    }

    if (!spentAt) {
      return res.status(400).send({ error: 'Time spent is required' });
    }

    if (!title) {
      return res.status(400).send({ error: 'Title is required' });
    }

    if (typeof amount !== 'number') {
      return res.status(400).send({ error: 'Amount must be a number' });
    }

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(400).send({ error: 'User not found' });
    }

    const expense = await Expense.create({
      userId,
      spentAt,
      title,
      amount,
      category,
      note,
    });

    res.status(201).send(expense);
  });

  app.get('/expenses/:id', async (req, res) => {
    const id = req.params.id;

    const currentExpense = await Expense.findByPk(id);

    if (!currentExpense) {
      return res.status(404).send({ error: 'Not found' });
    }

    res.status(200).send(currentExpense);
  });

  app.patch('/expenses/:id', async (req, res) => {
    const allowedFields = [
      'spentAt',
      'title',
      'amount',
      'category',
      'note',
      'userId',
    ];

    const args = req.body || {};
    const id = req.params.id;

    const currentExpense = await Expense.findByPk(id);

    if (!currentExpense) {
      return res.status(404).send({ error: 'Not found' });
    }

    if (Object.hasOwn(args, 'userId')) {
      if (!args.userId) {
        return res.status(400).send({ error: 'User ID is required' });
      }

      const user = await User.findByPk(args.userId);

      if (!user) {
        return res.status(400).send({ error: 'User not found' });
      }
    }

    await currentExpense.update(args, {
      fields: allowedFields,
    });

    res.status(200).send(currentExpense);
  });

  app.delete('/expenses/:id', async (req, res) => {
    const id = req.params.id;

    const currentExpense = await Expense.findByPk(id);

    if (!currentExpense) {
      return res.status(404).send({ error: 'Not found' });
    }

    await currentExpense.destroy();
    res.status(204).end();
  });

  return app;
}

module.exports = {
  createServer,
};
