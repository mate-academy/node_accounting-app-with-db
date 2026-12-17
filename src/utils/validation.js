'use strict';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isUuid = (value) => typeof value === 'string' && UUID_PATTERN.test(value);

const isId = (value) => /^[1-9]\d*$/.test(value) && Number(value) < 2 ** 31;

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim() !== '';

const isValidDate = (value) =>
  (typeof value === 'string' || typeof value === 'number') &&
  !Number.isNaN(new Date(value).getTime());

const isPlainObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

module.exports = {
  isUuid,
  isId,
  isNonEmptyString,
  isValidDate,
  isPlainObject,
};
