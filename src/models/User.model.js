'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../db.js');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    timestamps: false,
    hooks: {
      // PostgreSQL only truncates a table referenced by a foreign key
      // when CASCADE is used
      beforeBulkDestroy(options) {
        if (options.truncate) {
          options.cascade = true;
        }
      },
    },
  },
);

module.exports = {
  User,
};
