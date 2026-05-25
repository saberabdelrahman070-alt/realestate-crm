import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { leadSchema } from '@/lib/validations/schemas';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = leadSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { propertyId, name, email, phone, message, source } = result.data;

    // Verify property exists
    const property = await db.property.findUnique({
      where: { id: propertyId },
      select: { agentId: true },
    });

    if (!property) {
      return NextResponse.json(
        { error: 'Target property not found' },
        { status: 404 }
      );
    }

    // Check if client session exists
    const session = await getSession();
    const clientId = session?.userId || null;

    // Create the lead
    // Auto-assignment rule: Assign lead automatically to property agent
    const lead = await db.lead.create({
      data: {
        clientId,
        propertyId,
        assignedAgentId: property.agentId, // Auto-assigned
        name,
        email,
        phone,
        message,
        status: 'NEW',
        source: source || 'WEBSITE',
      },
    });

    return NextResponse.json(
      { message: 'Inquiry submitted successfully', lead },
      { status: 201 }
    );
  } catch (error) {
    console.error('Leads Submission API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
