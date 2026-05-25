import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status } = body; // APPROVED or REJECTED

    if (!status || (status !== 'APPROVED' && status !== 'REJECTED')) {
      return NextResponse.json(
        { error: 'Invalid approval status (must be APPROVED or REJECTED)' },
        { status: 400 }
      );
    }

    const profile = await db.agentProfile.findUnique({
      where: { id },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Agent profile not found' }, { status: 404 });
    }

    const updatedProfile = await db.agentProfile.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      message: `Agent profile has been ${status.toLowerCase()} successfully`,
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Agent Approval API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
