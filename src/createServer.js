'use strict';

const express = require('express');
const { User } = require('./models/User.model');
const { Expense } = require('./models/Expense.model');
const { Op } = require('sequelize');

const createServer = () => {
  const app = express();

  app.use(express.json());

  app.get('/users', async (req, res, next) => {
    try {
      const users = await User.findAll();

      res.status(200).json(users);
    } catch (error) {
      next(error);
    }
  });

  app.get('/expenses', async (req, res, next) => {
    const { userId, from, to, categories } = req.query;
    const where = {};

    if (userId) {
      where.userId = userId;
    }

    if (categories) {
      const list = String(categories)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      if (list.length > 0) {
        where.category = { [Op.in]: list };
      }
    }

    if (from || to) {
      where.spentAt = {};

      if (from) {
        const fromTime = Date.parse(from);

        if (Number.isNaN(fromTime)) {
          res.sendStatus(400);

          return;
        }

        where.spentAt[Op.gte] = new Date(fromTime);
      }

      if (to) {
        const toTime = Date.parse(to);

        if (Number.isNaN(toTime)) {
          res.sendStatus(400);

          return;
        }
        where.spentAt[Op.lte] = new Date(toTime);
      }
    }

    try {
      const expenses = await Expense.findAll({ where });

      res.status(200).json(expenses);
    } catch (error) {
      if (error?.parent?.code === '22P02') {
        res.sendStatus(404);

        return;
      }

      next(error);
    }
  });

  app.get('/users/:id', async (req, res, next) => {
    const { id } = req.params;

    try {
      const user = await User.findByPk(id);

      if (!user) {
        res.sendStatus(404);

        return;
      }

      res.status(200).json(user);
    } catch (error) {
      if (error?.parent?.code === '22P02') {
        res.sendStatus(404);

        return;
      }
      next(error);
    }
  });

  app.get('/expenses/:id', async (req, res, next) => {
    const { id } = req.params;

    try {
      const expense = await Expense.findByPk(id);

      if (!expense) {
        res.sendStatus(404);

        return;
      }

      res.status(200).json(expense);
    } catch (error) {
      if (error?.parent?.code === '22P02') {
        res.sendStatus(404);

        return;
      }
      next(error);
    }
  });

  app.post('/users', async (req, res, next) => {
    const { name } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      res.sendStatus(400);

      return;
    }

    try {
      const user = await User.create({
        name: name.trim(),
      });

      res.status(201).json(user);
    } catch (error) {
      if (error?.name === 'SequelizeValidationError') {
        res.sendStatus(400);

        return;
      }
      next(error);
    }
  });

  app.post('/expenses', async (req, res, next) => {
    const { userId, spentAt, title, amount, category, note } = req.body || {};

    if (
      !userId ||
      !spentAt ||
      !title ||
      amount === undefined ||
      !Number.isFinite(amount) ||
      amount === null
    ) {
      res.sendStatus(400);

      return;
    }

    try {
      const user = await User.findByPk(userId);

      if (!user) {
        res.sendStatus(400);

        return;
      }

      const expense = await Expense.create({
        userId,
        spentAt,
        title,
        amount,
        category: category ?? null,
        note: note ?? '',
      });

      res.status(201).json(expense);
    } catch (error) {
      if (
        error?.parent?.code === '22P02' ||
        error?.parent?.code === '23503' ||
        error?.name === 'SequelizeValidationError' ||
        error?.name === 'SequelizeForeignKeyConstraintError'
      ) {
        res.sendStatus(400);

        return;
      }

      next(error);
    }
  });

  app.delete('/users/:id', async (req, res, next) => {
    const { id } = req.params;

    try {
      const deletedCount = await User.destroy({
        where: {
          id,
        },
      });

      if (deletedCount === 0) {
        res.sendStatus(404);

        return;
      }

      await Expense.destroy({
        where: { userId: id },
      });

      res.sendStatus(204);
    } catch (error) {
      if (error?.parent?.code === '22P02') {
        res.sendStatus(404);

        return;
      }
      next(error);
    }
  });

  app.delete('/expenses/:id', async (req, res, next) => {
    const { id } = req.params;

    try {
      const deletedCount = await Expense.destroy({
        where: { id },
      });

      if (deletedCount === 0) {
        res.sendStatus(404);

        return;
      }

      res.sendStatus(204);
    } catch (error) {
      if (error?.parent?.code === '22P02') {
        res.sendStatus(404);

        return;
      }

      next(error);
    }
  });

  app.patch('/users/:id', async (req, res, next) => {
    const { id } = req.params;
    const { name } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      res.sendStatus(400);

      return;
    }

    try {
      const user = await User.findByPk(id);

      if (!user) {
        res.sendStatus(404);

        return;
      }

      await user.update({ name: name.trim() });

      res.status(200).json(user);
    } catch (error) {
      if (
        error?.name === 'SequelizeValidationError' ||
        error?.parent?.code === '22P02'
      ) {
        res.sendStatus(404);

        return;
      }
      next(error);
    }
  });

  app.patch('/expenses/:id', async (req, res, next) => {
    const { id } = req.params;
    const { userId, spentAt, title, amount, category, note } = req.body || {};
    const patch = {};

    if (userId !== undefined) {
      patch.userId = userId;
    }

    if (spentAt !== undefined) {
      if (Number.isNaN(Date.parse(spentAt))) {
        res.sendStatus(400);

        return;
      }

      patch.spentAt = spentAt;
    }

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0) {
        res.sendStatus(400);

        return;
      }
      patch.title = title.trim();
    }

    if (amount !== undefined) {
      if (
        typeof amount !== 'number' ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        res.sendStatus(400);

        return;
      }

      patch.amount = amount;
    }

    if (category !== undefined) {
      patch.category = category;
    }

    if (note !== undefined) {
      patch.note = note;
    }

    try {
      const expense = await Expense.findByPk(id);

      if (!expense) {
        res.sendStatus(404);

        return;
      }

      if (patch.userId !== undefined) {
        const user = await User.findByPk(patch.userId);

        if (!user) {
          res.sendStatus(400);

          return;
        }
      }

      await expense.update(patch);

      res.status(200).json(expense);
    } catch (error) {
      if (
        error?.parent?.code === '22P02' ||
        error?.parent?.code === '23503' ||
        error?.name === 'SequelizeValidationError' ||
        error?.name === 'SequelizeForeignKeyConstraintError'
      ) {
        res.sendStatus(404);

        return;
      }

      next(error);
    }
  });

  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'No correct JSON format' });

      return;
    }

    next(err);
  });

  return app;
};

module.exports = {
  createServer,
};
