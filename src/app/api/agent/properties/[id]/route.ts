import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { propertySchema } from '@/lib/validations/schemas';

// 1. PUT to edit property (Agent can only edit own)
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const property = await db.property.findUnique({
      where: { id },
    });

    if (!property) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    // Business Rule: Agent can only edit own properties (Admin can edit any)
    if (property.agentId !== session.userId && session.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'You are not authorized to edit this property' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const result = propertySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await db.property.update({
      where: { id },
      data: {
        ...result.data,
        status: 'PENDING', // Reset status to PENDING on edit for admin re-approval!
      },
    });

    return NextResponse.json({
      message: 'Property updated successfully and is pending review',
      property: updated,
    });
  } catch (error) {
    console.error('Update Property API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 2. DELETE to remove property (Agent can only delete own)
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const property = await db.property.findUnique({
      where: { id },
    });

    if (!property) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    // Business Rule: Agent can only delete own properties (Admin can delete any)
    if (property.agentId !== session.userId && session.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'You are not authorized to delete this property' },
        { status: 403 }
      );
    }

    await db.property.delete({
      where: { id },
    });

    return NextResponse.json({
      message: 'Property deleted successfully',
    });
  } catch (error) {
    console.error('Delete Property API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
