'use strict';

const express = require('express');
const { Op } = require('sequelize');
const {
  models: { User, Expense },
} = require('./models/models');

const createServer = () => {
  const app = express();

  app.use(express.json());

  app.post('/users', async (req, res) => {
    const { name } = req.body || {};

    if (!name) {
      return res.sendStatus(400);
    }

    const user = await User.create({ name });

    return res.status(201).json(user);
  });

  app.get('/users', async (req, res) => {
    const user = await User.findAll();

    return res.status(200).json(user);
  });

  app.get('/users/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.sendStatus(404);
    }

    return res.status(200).json(user);
  });

  app.patch('/users/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.sendStatus(404);
    }

    const { name } = req.body || {};

    if (name !== undefined) {
      await user.update({ name });
    }

    return res.status(200).json(user);
  });

  app.delete('/users/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.sendStatus(404);
    }

    await user.destroy();

    return res.sendStatus(204);
  });

  app.post('/expenses', async (req, res) => {
    const { spentAt, title, amount, userId, category, note } = req.body || {};

    if (!spentAt || !title || !amount || !userId) {
      return res.sendStatus(400);
    }

    const user = await User.findByPk(userId);

    if (!user) {
      return res.sendStatus(400);
    }

    const expens = await Expense.create({
      spentAt,
      title,
      amount,
      userId,
      category,
      note,
    });

    return res.status(201).json(expens);
  });

  app.get('/expenses', async (req, res) => {
    const { userId, from, to, categories } = req.query;

    const where = {};

    if (userId) {
      where.userId = userId;
    }

    if (from && to) {
      where.spentAt = { [Op.between]: [from, to] };
    } else if (from) {
      where.spentAt = { [Op.gte]: from };
    } else if (to) {
      where.spentAt = { [Op.lte]: to };
    }

    if (categories) {
      where.category = { [Op.in]: categories.split(',') };
    }

    const expense = await Expense.findAll({ where });

    return res.status(200).json(expense);
  });

  app.get('/expenses/:id', async (req, res) => {
    const expense = await Expense.findByPk(req.params.id);

    if (!expense) {
      return res.sendStatus(404);
    }

    return res.status(200).json(expense);
  });

  app.patch('/expenses/:id', async (req, res) => {
    const expense = await Expense.findByPk(req.params.id);

    if (!expense) {
      return res.sendStatus(404);
    }

    const { spentAt, title, amount, userId, category, note } = req.body || {};

    await expense.update({
      spentAt,
      title,
      amount,
      userId,
      category,
      note,
    });

    return res.status(200).json(expense);
  });

  app.delete('/expenses/:id', async (req, res) => {
    const expense = await Expense.findByPk(req.params.id);

    if (!expense) {
      return res.sendStatus(404);
    }

    await expense.destroy();

    return res.sendStatus(204);
  });

  return app;
};

module.exports = {
  createServer,
};
