'use strict';

const {
  isUuid,
  isNonEmptyString,
  isValidDate,
  isPlainObject,
} = require('./validation');

const REQUIRED_FIELDS = ['spentAt', 'title', 'amount', 'userId'];

const isOptionalString = (value) => value === null || typeof value === 'string';

const validators = {
  userId: isUuid,
  spentAt: isValidDate,
  title: isNonEmptyString,
  amount: (value) => typeof value === 'number' && Number.isFinite(value),
  category: isOptionalString,
  note: isOptionalString,
};

const pickFields = (body) =>
  Object.keys(validators).reduce((data, field) => {
    if (body[field] !== undefined) {
      return {
        ...data,
        [field]: body[field],
      };
    }

    return data;
  }, {});

const getErrors = (data) =>
  Object.keys(data)
    .filter((field) => !validators[field](data[field]))
    .map((field) => `"${field}" is invalid`);

const parseNewExpense = (body) => {
  if (!isPlainObject(body)) {
    return {
      data: {},
      errors: ['Request body is required'],
    };
  }

  const data = pickFields(body);
  const errors = [
    ...REQUIRED_FIELDS.filter((field) => data[field] === undefined).map(
      (field) => `"${field}" is required`,
    ),
    ...getErrors(data),
  ];

  return {
    data,
    errors,
  };
};

const parseExpenseUpdate = (body) => {
  if (!isPlainObject(body)) {
    return {
      data: {},
      errors: ['Request body is required'],
    };
  }

  const data = pickFields(body);
  const errors = getErrors(data);

  if (!Object.keys(data).length) {
    errors.push('Nothing to update');
  }

  return {
    data,
    errors,
  };
};

const parseFilters = ({ userId, categories, from, to }) => {
  const errors = [];

  if (userId !== undefined && !isUuid(userId)) {
    errors.push('"userId" is invalid');
  }

  if (from !== undefined && !isValidDate(from)) {
    errors.push('"from" should be a valid date');
  }

  if (to !== undefined && !isValidDate(to)) {
    errors.push('"to" should be a valid date');
  }

  const categoryList = []
    .concat(categories || [])
    .flatMap((category) => String(category).split(','))
    .map((category) => category.trim())
    .filter(Boolean);

  return {
    errors,
    filters: {
      userId,
      categories: categoryList,
      from: from && new Date(from),
      to: to && new Date(to),
    },
  };
};

module.exports = {
  parseNewExpense,
  parseExpenseUpdate,
  parseFilters,
};
