import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { WorkoutSplit } from '@/types/user';

const VALID_SPLITS: WorkoutSplit[] = ['UPPER_LOWER', 'PUSH_PULL', 'PPL', 'FULL_BODY'];

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      workoutSplit: true,
      daysPerWeek: true,
      fitnessGoal: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({
    preferences: {
      workoutSplit: user.workoutSplit,
      daysPerWeek: user.daysPerWeek,
      fitnessGoal: user.fitnessGoal,
    },
  });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { workoutSplit, daysPerWeek, fitnessGoal } = body;

  if (daysPerWeek !== undefined && daysPerWeek !== null) {
    const daysNum = Number(daysPerWeek);
    if (isNaN(daysNum) || daysNum < 1 || daysNum > 7) {
      return NextResponse.json(
        { error: 'daysPerWeek must be a number between 1 and 7' },
        { status: 400 }
      );
    }
  }

  if (workoutSplit !== undefined && workoutSplit !== null) {
    if (!VALID_SPLITS.includes(workoutSplit)) {
      return NextResponse.json(
        { error: `workoutSplit must be one of: ${VALID_SPLITS.join(', ')}` },
        { status: 400 }
      );
    }
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(workoutSplit !== undefined && { workoutSplit }),
      ...(daysPerWeek !== undefined && { daysPerWeek }),
      ...(fitnessGoal !== undefined && { fitnessGoal }),
    },
    select: {
      id: true,
      email: true,
      name: true,
      workoutSplit: true,
      daysPerWeek: true,
      fitnessGoal: true,
    },
  });

  return NextResponse.json({
    message: 'Preferences updated successfully',
    preferences: {
      workoutSplit: updatedUser.workoutSplit,
      daysPerWeek: updatedUser.daysPerWeek,
      fitnessGoal: updatedUser.fitnessGoal,
    },
    user: updatedUser,
  });
}

export async function PUT(request: NextRequest) {
  return POST(request);
}

export async function PATCH(request: NextRequest) {
  return POST(request);
}
