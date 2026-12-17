'use strict';

const UUID_PATTERN = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const MAX_INTEGER = 2147483647;
const MAX_STRING_LENGTH = 255;

const isUuid = (value) => {
  return typeof value === 'string' && UUID_PATTERN.test(value);
};

const isIntegerId = (value) => {
  return /^[1-9]\d*$/.test(value) && Number(value) <= MAX_INTEGER;
};

const isNonEmptyString = (value) => {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= MAX_STRING_LENGTH
  );
};

const isDateString = (value) => {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
};

const expenseValidators = {
  spentAt: isDateString,
  title: isNonEmptyString,
  amount: Number.isFinite,
  category: (value) => value === null || isNonEmptyString(value),
  note: (value) => value === null || typeof value === 'string',
};

module.exports = {
  isUuid,
  isIntegerId,
  isNonEmptyString,
  isDateString,
  expenseValidators,
};
