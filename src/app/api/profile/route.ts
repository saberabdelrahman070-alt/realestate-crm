import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession, setSessionCookie } from '@/lib/auth';

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, email, phone, bio, specialization, experienceYears, licenseNumber } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required fields' },
        { status: 400 }
      );
    }

    // Check if email already in use by another user
    const existingUser = await db.user.findFirst({
      where: {
        email,
        id: { not: session.userId },
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'This email is already in use by another account' },
        { status: 400 }
      );
    }

    // Update user and agent profile transactionally
    const updatedUser = await db.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: session.userId },
        data: {
          name,
          email,
          phone: phone || null,
        },
      });

      if (session.role === 'AGENT') {
        const parsedExp = experienceYears !== undefined ? parseInt(experienceYears) : undefined;
        
        await tx.agentProfile.upsert({
          where: { userId: session.userId },
          update: {
            bio: bio || '',
            specialization: specialization || '',
            experienceYears: parsedExp !== undefined && !isNaN(parsedExp) ? parsedExp : 0,
            licenseNumber: licenseNumber || null,
          },
          create: {
            userId: session.userId,
            bio: bio || '',
            specialization: specialization || '',
            experienceYears: parsedExp !== undefined && !isNaN(parsedExp) ? parsedExp : 0,
            licenseNumber: licenseNumber || null,
            status: 'APPROVED', // Keep approved if they already had it
          },
        });
      }

      return user;
    });

    // Resign session cookie to update Name and Email displayed in UI
    await setSessionCookie({
      userId: updatedUser.id,
      email: updatedUser.email,
      role: updatedUser.role,
      name: updatedUser.name,
    });

    return NextResponse.json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error('Update Profile API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
