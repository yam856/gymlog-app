const express = require('express');
const {
  listExercises,
  createExercise,
  deleteExercise,
} = require('../controllers/exerciseController');
const { requireAuth } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { validateExerciseInput } = require('../validators/exerciseValidators');

const router = express.Router();

// All exercise routes require authentication (Phase 0 / P0-4).
router.use(requireAuth);

router.get('/', listExercises);
router.post('/', validate(validateExerciseInput), createExercise);
router.delete('/:id', deleteExercise);

module.exports = router;
