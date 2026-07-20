/**
 * POST /api/auth/register
 * Creates a new User account. Public route (not guarded by middleware).
 */
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { validateRegisterInput } from '@/lib/validation';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  if (!body) {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const { email, password, name } = body as { email?: string; password?: string; name?: string };

  const validation = validateRegisterInput({ email: email ?? '', password: password ?? '', name });
  if (!validation.valid) {
    const firstError = Object.values(validation.errors)[0];
    return NextResponse.json({ error: firstError, errors: validation.errors }, { status: 400 });
  }

  const normalizedEmail = email!.toLowerCase().trim();

  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existingUser) {
    return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
  }

  const passwordHash = await hashPassword(password!);

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      name: name!.trim(),
      passwordHash
    },
    select: { id: true, email: true, name: true, createdAt: true }
  });

  return NextResponse.json({ user }, { status: 201 });
}
