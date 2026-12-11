'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../db.js');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    name: {
      type: DataTypes.STRING,
      defaultValue: 'Jane Doe',
    },
  },
  {
    tableName: 'User',
    updatedAt: false,
    createdAt: false,
  },
);

module.exports = {
  User,
};
