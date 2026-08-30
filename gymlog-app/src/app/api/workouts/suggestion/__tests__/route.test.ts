import { GET } from '../route';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { NextRequest } from 'next/server';

jest.mock('next-auth', () => ({
  getServerSession: jest.fn(),
}));

jest.mock('@/lib/db', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
    workout: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
    exerciseCatalog: {
      findMany: jest.fn(),
    },
    set: {
      findMany: jest.fn(),
    },
  },
}));

describe('GET /api/workouts/suggestion', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 401 when user is not authenticated', async () => {
    (getServerSession as jest.Mock).mockResolvedValueOnce(null);

    const request = new NextRequest('http://localhost:3000/api/workouts/suggestion');
    const response = await GET(request);

    expect(response.status).toBe(401);
  });

  it('returns pattern "upper" (never "push" or "pull") for UPPER_LOWER split when no completed workouts exist', async () => {
    (getServerSession as jest.Mock).mockResolvedValueOnce({
      user: { id: 'user-1' },
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      workoutSplit: 'UPPER_LOWER',
      daysPerWeek: 4,
      fitnessGoal: 'hypertrophy',
      height: 180,
      weight: 75,
    });
    (prisma.workout.findMany as jest.Mock).mockResolvedValueOnce([]);
    (prisma.workout.findFirst as jest.Mock).mockResolvedValueOnce(null);
    (prisma.exerciseCatalog.findMany as jest.Mock).mockResolvedValueOnce([
      { id: '1', name: 'Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', category: 'compound' },
      { id: '2', name: 'Barbell Row', muscleGroup: 'back', equipment: 'barbell', category: 'compound' },
    ]);
    (prisma.set.findMany as jest.Mock).mockResolvedValueOnce([]);

    const request = new NextRequest('http://localhost:3000/api/workouts/suggestion');
    const response = await GET(request);

    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.pattern).toBe('upper');
    expect(json.pattern).not.toBe('push');
    expect(json.pattern).not.toBe('pull');
    expect(json.userPreferences).toEqual({
      workoutSplit: 'UPPER_LOWER',
      daysPerWeek: 4,
      fitnessGoal: 'hypertrophy',
      height: 180,
      weight: 75,
    });
  });

  it('returns pattern "lower" for UPPER_LOWER split when recent completed workout was upper body', async () => {
    (getServerSession as jest.Mock).mockResolvedValueOnce({
      user: { id: 'user-1' },
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      workoutSplit: 'UPPER_LOWER',
      daysPerWeek: 4,
      fitnessGoal: 'hypertrophy',
    });
    (prisma.workout.findMany as jest.Mock).mockResolvedValueOnce([
      {
        id: 'w-1',
        startedAt: new Date(),
        workoutExercises: [
          { exercise: { id: '1', muscleGroup: 'chest' } },
          { exercise: { id: '2', muscleGroup: 'back' } },
        ],
      },
    ]);
    (prisma.workout.findFirst as jest.Mock).mockResolvedValueOnce(null);
    (prisma.exerciseCatalog.findMany as jest.Mock).mockResolvedValueOnce([
      { id: '3', name: 'Back Squat', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
    ]);
    (prisma.set.findMany as jest.Mock).mockResolvedValueOnce([]);

    const request = new NextRequest('http://localhost:3000/api/workouts/suggestion');
    const response = await GET(request);

    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.pattern).toBe('lower');
    expect(json.pattern).not.toBe('push');
    expect(json.pattern).not.toBe('pull');
  });
});
