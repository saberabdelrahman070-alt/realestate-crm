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
    const { status } = body; // APPROVED, REJECTED, etc.

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }

    const property = await db.property.findUnique({
      where: { id },
    });

    if (!property) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    const updated = await db.property.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      message: `Property status updated to ${status.toLowerCase()} successfully`,
      property: updated,
    });
  } catch (error) {
    console.error('Property Approval API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
