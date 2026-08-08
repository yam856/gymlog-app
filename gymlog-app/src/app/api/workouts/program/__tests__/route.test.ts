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
    exerciseCatalog: {
      findMany: jest.fn(),
    },
  },
}));

describe('GET /api/workouts/program', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 401 when unauthenticated', async () => {
    (getServerSession as jest.Mock).mockResolvedValueOnce(null);

    const request = new NextRequest('http://localhost:3000/api/workouts/program');
    const response = await GET(request);

    expect(response.status).toBe(401);
  });

  it('generates program for user based on DB preferences', async () => {
    (getServerSession as jest.Mock).mockResolvedValueOnce({
      user: { id: 'user-1' },
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      workoutSplit: 'UPPER_LOWER',
      daysPerWeek: 4,
      fitnessGoal: 'hypertrophy',
    });
    (prisma.exerciseCatalog.findMany as jest.Mock).mockResolvedValueOnce([
      { id: '1', name: 'Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', category: 'compound' },
      { id: '2', name: 'Barbell Row', muscleGroup: 'back', equipment: 'barbell', category: 'compound' },
      { id: '3', name: 'Overhead Press', muscleGroup: 'shoulders', equipment: 'barbell', category: 'compound' },
      { id: '4', name: 'Barbell Curl', muscleGroup: 'biceps', equipment: 'barbell', category: 'isolation' },
      { id: '5', name: 'Triceps Pushdown', muscleGroup: 'triceps', equipment: 'cable', category: 'isolation' },
      { id: '6', name: 'Back Squat', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
      { id: '7', name: 'Romanian Deadlift', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
      { id: '8', name: 'Deadlift', muscleGroup: 'back', equipment: 'barbell', category: 'compound' },
      { id: '9', name: 'Plank', muscleGroup: 'core', equipment: 'bodyweight', category: 'isolation' },
    ]);

    const request = new NextRequest('http://localhost:3000/api/workouts/program');
    const response = await GET(request);

    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.program).toBeDefined();
    expect(json.program.split).toBe('UPPER_LOWER');
    expect(json.program.workouts).toHaveLength(4);
    expect(json.program.workouts.map((w: any) => w.templateKey)).toEqual([
      'UPPER_1',
      'UPPER_2',
      'LOWER_1',
      'LOWER_2',
    ]);
  });
});
