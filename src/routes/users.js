'use strict';

const express = require('express');
const usersController = require('../controllers/usersController');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(usersController.getAll));
router.post('/', asyncHandler(usersController.create));
router.get('/:id', asyncHandler(usersController.getById));
router.patch('/:id', asyncHandler(usersController.update));
router.delete('/:id', asyncHandler(usersController.remove));

module.exports = router;
