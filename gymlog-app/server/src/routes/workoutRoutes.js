const express = require('express');
const {
  listWorkouts,
  createWorkout,
  getWorkout,
  updateWorkout,
  deleteWorkout,
  addSet,
  updateSet,
  deleteSet,
} = require('../controllers/workoutController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Every workout/set route is protected — unauthenticated requests get 401
// (resolves Phase 0 / P0-4: authMiddleware was previously inconsistently applied).
router.use(requireAuth);

router.get('/', listWorkouts);
router.post('/', createWorkout);

router.get('/:id', getWorkout);
router.patch('/:id', updateWorkout);
router.delete('/:id', deleteWorkout);

router.post('/:id/sets', addSet);
router.patch('/:workoutId/sets/:setId', updateSet);
router.delete('/:workoutId/sets/:setId', deleteSet);

module.exports = router;
