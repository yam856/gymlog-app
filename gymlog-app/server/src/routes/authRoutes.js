const express = require('express');
const { register, login, refresh, logout, getMe } = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { validateRegisterInput, validateLoginInput } = require('../validators/authValidators');

const router = express.Router();

router.post('/register', validate(validateRegisterInput), register);
router.post('/login', validate(validateLoginInput), login);
router.post('/refresh', refresh);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, getMe);

module.exports = router;
