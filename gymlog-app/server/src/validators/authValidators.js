const { VALIDATION } = require('../../../shared/constants');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegisterInput(body = {}) {
  const errors = [];
  const { name, email, password } = body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push('Name is required');
  } else if (name.length > VALIDATION.USER.MAX_NAME_LENGTH) {
    errors.push(`Name must be at most ${VALIDATION.USER.MAX_NAME_LENGTH} characters`);
  }

  if (!email || typeof email !== 'string' || !EMAIL_RE.test(email)) {
    errors.push('A valid email is required');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
  } else if (password.length < VALIDATION.USER.MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${VALIDATION.USER.MIN_PASSWORD_LENGTH} characters`);
  }

  return errors;
}

function validateLoginInput(body = {}) {
  const errors = [];
  const { email, password } = body;

  if (!email || typeof email !== 'string') {
    errors.push('Email is required');
  }
  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
  }

  return errors;
}

module.exports = { validateRegisterInput, validateLoginInput };
