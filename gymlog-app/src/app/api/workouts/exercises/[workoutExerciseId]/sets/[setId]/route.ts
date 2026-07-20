/**
 * PATCH  /api/workouts/exercises/:workoutExerciseId/sets/:setId — Edit a logged set.
 * DELETE /api/workouts/exercises/:workoutExerciseId/sets/:setId — Remove a logged set.
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { validateSetInput } from '@/lib/validation';

async function getOwnedSet(setId: string, workoutExerciseId: string, userId: string) {
  return prisma.set.findFirst({
    where: {
      id: setId,
      workoutExerciseId,
      workoutExercise: { workout: { userId } }
    }
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { workoutExerciseId: string; setId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const existing = await getOwnedSet(params.setId, params.workoutExerciseId, userId);

  if (!existing) {
    return NextResponse.json({ error: 'Set not found.' }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const { reps, weight, unit, rpe } = body as {
    reps?: number;
    weight?: number;
    unit?: 'kg' | 'lb';
    rpe?: number | null;
  };

  const validation = validateSetInput({
    reps: reps ?? existing.reps,
    weight: weight ?? existing.weight,
    unit: unit ?? existing.unit,
    rpe: rpe ?? existing.rpe
  });

  if (!validation.valid) {
    return NextResponse.json(
      { error: Object.values(validation.errors)[0], errors: validation.errors },
      { status: 400 }
    );
  }

  const updated = await prisma.set.update({
    where: { id: existing.id },
    data: {
      ...(reps !== undefined ? { reps } : {}),
      ...(weight !== undefined ? { weight } : {}),
      ...(unit !== undefined ? { unit } : {}),
      ...(rpe !== undefined ? { rpe } : {})
    }
  });

  return NextResponse.json({ ...updated, completedAt: updated.completedAt?.toISOString() ?? null });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { workoutExerciseId: string; setId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const existing = await getOwnedSet(params.setId, params.workoutExerciseId, userId);

  if (!existing) {
    return NextResponse.json({ error: 'Set not found.' }, { status: 404 });
  }

  await prisma.set.delete({ where: { id: existing.id } });

  return new NextResponse(null, { status: 204 });
}
