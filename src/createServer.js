'use strict';

const express = require('express');
const cors = require('cors');
const { Op } = require('sequelize');
const { validate: isUuidFormat } = require('uuid');
const {
  models: { User, Expense },
} = require('./models/models');

const isUuid = (value) => typeof value === 'string' && isUuidFormat(value);
const isPositiveInt = (value) => /^\d+$/.test(String(value));
const isNonEmptyString = (value) => {
  return typeof value === 'string' && value.trim() !== '';
};

const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const findUser = (id) => (isUuid(id) ? User.findByPk(id) : null);
const findExpense = (id) => (isPositiveInt(id) ? Expense.findByPk(id) : null);

const createServer = () => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get(
    '/users',
    asyncHandler(async (req, res) => {
      const users = await User.findAll({ order: [['name', 'ASC']] });

      res.json(users);
    }),
  );

  app.post(
    '/users',
    asyncHandler(async (req, res) => {
      const { name } = req.body || {};

      if (!isNonEmptyString(name)) {
        res.status(400).json({ message: 'Name is required' });

        return;
      }

      const user = await User.create({ name });

      res.status(201).json(user);
    }),
  );

  app.get(
    '/users/:id',
    asyncHandler(async (req, res) => {
      const user = await findUser(req.params.id);

      if (!user) {
        res.status(404).json({ message: 'User not found' });

        return;
      }

      res.json(user);
    }),
  );

  app.patch(
    '/users/:id',
    asyncHandler(async (req, res) => {
      const user = await findUser(req.params.id);

      if (!user) {
        res.status(404).json({ message: 'User not found' });

        return;
      }

      const { name } = req.body || {};

      if (!isNonEmptyString(name)) {
        res.status(400).json({ message: 'Name is required' });

        return;
      }

      await user.update({ name });

      res.json(user);
    }),
  );

  app.delete(
    '/users/:id',
    asyncHandler(async (req, res) => {
      const user = await findUser(req.params.id);

      if (!user) {
        res.status(404).json({ message: 'User not found' });

        return;
      }

      await Expense.destroy({ where: { userId: user.id } });
      await user.destroy();

      res.sendStatus(204);
    }),
  );

  app.get(
    '/expenses',
    asyncHandler(async (req, res) => {
      const { userId, categories, from, to } = req.query;
      const where = {};

      if (userId) {
        if (!isUuid(userId)) {
          res.json([]);

          return;
        }

        where.userId = userId;
      }

      if (categories) {
        where.category = {
          [Op.in]: String(categories)
            .split(',')
            .map((category) => category.trim()),
        };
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

      const expenses = await Expense.findAll({
        where,
        order: [['id', 'ASC']],
      });

      res.json(expenses);
    }),
  );

  app.post(
    '/expenses',
    asyncHandler(async (req, res) => {
      const { userId, spentAt, title, amount, category, note } =
        req.body || {};

      if (
        !isUuid(userId) ||
        !spentAt ||
        Number.isNaN(new Date(spentAt).getTime()) ||
        !isNonEmptyString(title) ||
        !Number.isInteger(amount)
      ) {
        res.status(400).json({ message: 'Required fields are missing' });

        return;
      }

      const user = await User.findByPk(userId);

      if (!user) {
        res.status(400).json({ message: 'User not found' });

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

      res.status(201).json(expense);
    }),
  );

  app.get(
    '/expenses/:id',
    asyncHandler(async (req, res) => {
      const expense = await findExpense(req.params.id);

      if (!expense) {
        res.status(404).json({ message: 'Expense not found' });

        return;
      }

      res.json(expense);
    }),
  );

  app.patch(
    '/expenses/:id',
    asyncHandler(async (req, res) => {
      const expense = await findExpense(req.params.id);

      if (!expense) {
        res.status(404).json({ message: 'Expense not found' });

        return;
      }

      const allowedFields = [
        'userId',
        'spentAt',
        'title',
        'amount',
        'category',
        'note',
      ];
      const updates = {};
      const body = req.body || {};

      allowedFields.forEach((field) => {
        if (body[field] !== undefined) {
          updates[field] = body[field];
        }
      });

      if (Object.keys(updates).length === 0) {
        res.status(400).json({ message: 'Nothing to update' });

        return;
      }

      if (updates.userId !== undefined) {
        const user = await findUser(updates.userId);

        if (!user) {
          res.status(400).json({ message: 'User not found' });

          return;
        }
      }

      await expense.update(updates);

      res.json(expense);
    }),
  );

  app.delete(
    '/expenses/:id',
    asyncHandler(async (req, res) => {
      const expense = await findExpense(req.params.id);

      if (!expense) {
        res.status(404).json({ message: 'Expense not found' });

        return;
      }

      await expense.destroy();

      res.sendStatus(204);
    }),
  );

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.name === 'SequelizeValidationError') {
      res.status(400).json({ message: err.message });

      return;
    }

    res.status(500).json({ message: 'Internal server error' });
  });

  return app;
};

module.exports = {
  createServer,
};
