'use strict';

const express = require('express');
const expensesController = require('../controllers/expensesController');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(expensesController.getAll));
router.post('/', asyncHandler(expensesController.create));
router.get('/:id', asyncHandler(expensesController.getById));
router.patch('/:id', asyncHandler(expensesController.update));
router.delete('/:id', asyncHandler(expensesController.remove));

module.exports = router;
