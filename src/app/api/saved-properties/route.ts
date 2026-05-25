import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';

// 1. GET all saved properties for current client
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const saved = await db.savedProperty.findMany({
      where: { userId: session.userId },
      include: {
        property: {
          include: {
            location: true,
            category: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ saved: saved.map((s) => s.property) });
  } catch (error) {
    console.error('Get Saved Properties error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 2. POST to save a property
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'You must be logged in to save properties' },
        { status: 401 }
      );
    }

    const { propertyId } = await req.json();
    if (!propertyId) {
      return NextResponse.json(
        { error: 'Property ID is required' },
        { status: 400 }
      );
    }

    // Check if already saved
    const existing = await db.savedProperty.findUnique({
      where: {
        userId_propertyId: {
          userId: session.userId,
          propertyId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { message: 'Property already saved' },
        { status: 200 }
      );
    }

    const saved = await db.savedProperty.create({
      data: {
        userId: session.userId,
        propertyId,
      },
    });

    return NextResponse.json(
      { message: 'Property saved successfully', saved },
      { status: 201 }
    );
  } catch (error) {
    console.error('Save Property error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 3. DELETE to unsave a property
export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get('propertyId');

    if (!propertyId) {
      return NextResponse.json(
        { error: 'Property ID is required' },
        { status: 400 }
      );
    }

    await db.savedProperty.delete({
      where: {
        userId_propertyId: {
          userId: session.userId,
          propertyId,
        },
      },
    });

    return NextResponse.json({ message: 'Property removed from saved list' });
  } catch (error) {
    console.error('Unsave Property error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
