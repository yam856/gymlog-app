import { GET, POST } from '../route';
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
      update: jest.fn(),
    },
  },
}));

describe('User Preferences API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/user/preferences', () => {
    it('returns 401 when not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce(null);

      const request = new NextRequest('http://localhost:3000/api/user/preferences');
      const response = await GET(request);

      expect(response.status).toBe(401);
      const json = await response.json();
      expect(json.error).toBe('Unauthorized');
    });

    it('returns user preferences when authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce({
        user: { id: 'user-123' },
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
        id: 'user-123',
        workoutSplit: 'UPPER_LOWER',
        daysPerWeek: 4,
        fitnessGoal: 'Build Muscle',
      });

      const request = new NextRequest('http://localhost:3000/api/user/preferences');
      const response = await GET(request);

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json.preferences).toEqual({
        workoutSplit: 'UPPER_LOWER',
        daysPerWeek: 4,
        fitnessGoal: 'Build Muscle',
      });
    });
  });

  describe('POST /api/user/preferences', () => {
    it('returns 401 when not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce(null);

      const request = new NextRequest('http://localhost:3000/api/user/preferences', {
        method: 'POST',
        body: JSON.stringify({ daysPerWeek: 4 }),
      });
      const response = await POST(request);

      expect(response.status).toBe(401);
    });

    it('returns 400 when daysPerWeek is invalid', async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce({
        user: { id: 'user-123' },
      });

      const request = new NextRequest('http://localhost:3000/api/user/preferences', {
        method: 'POST',
        body: JSON.stringify({ daysPerWeek: 10 }),
      });
      const response = await POST(request);

      expect(response.status).toBe(400);
      const json = await response.json();
      expect(json.error).toContain('between 1 and 7');
    });

    it('returns 400 when workoutSplit is invalid', async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce({
        user: { id: 'user-123' },
      });

      const request = new NextRequest('http://localhost:3000/api/user/preferences', {
        method: 'POST',
        body: JSON.stringify({ workoutSplit: 'INVALID_SPLIT' }),
      });
      const response = await POST(request);

      expect(response.status).toBe(400);
      const json = await response.json();
      expect(json.error).toContain('workoutSplit must be one of');
    });

    it('updates user preferences successfully', async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce({
        user: { id: 'user-123' },
      });
      (prisma.user.update as jest.Mock).mockResolvedValueOnce({
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
        workoutSplit: 'PPL',
        daysPerWeek: 5,
        fitnessGoal: 'Strength',
      });

      const request = new NextRequest('http://localhost:3000/api/user/preferences', {
        method: 'POST',
        body: JSON.stringify({
          workoutSplit: 'PPL',
          daysPerWeek: 5,
          fitnessGoal: 'Strength',
        }),
      });
      const response = await POST(request);

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json.preferences).toEqual({
        workoutSplit: 'PPL',
        daysPerWeek: 5,
        fitnessGoal: 'Strength',
      });
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: {
          workoutSplit: 'PPL',
          daysPerWeek: 5,
          fitnessGoal: 'Strength',
        },
        select: expect.any(Object),
      });
    });
  });
});
