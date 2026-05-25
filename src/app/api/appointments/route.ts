import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'You must be signed in to request a viewing' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { propertyId, scheduledAt, notes } = body;

    if (!propertyId || !scheduledAt) {
      return NextResponse.json(
        { error: 'Property ID and scheduled date/time are required' },
        { status: 400 }
      );
    }

    const scheduledDate = new Date(scheduledAt);
    if (isNaN(scheduledDate.getTime()) || scheduledDate.getTime() < Date.now()) {
      return NextResponse.json(
        { error: 'Appointment date must be a valid future date' },
        { status: 400 }
      );
    }

    // Fetch property details to identify assigned agent
    const property = await db.property.findUnique({
      where: { id: propertyId },
      select: { id: true, title: true, agentId: true },
    });

    if (!property) {
      return NextResponse.json(
        { error: 'Target property not found' },
        { status: 404 }
      );
    }

    // Fetch user phone for lead creation
    const user = await db.user.findUnique({
      where: { id: session.userId },
      select: { phone: true },
    });

    // Create both Lead and Viewing Appointment transactionally
    const result = await db.$transaction(async (tx) => {
      // 1. Create a Lead with status VIEWING_SCHEDULED
      const lead = await tx.lead.create({
        data: {
          clientId: session.userId,
          propertyId: property.id,
          assignedAgentId: property.agentId,
          name: session.name,
          email: session.email,
          phone: user?.phone || '+201000000000',
          message: `Automatic lead generated for viewing appointment scheduled on ${scheduledDate.toLocaleDateString()}.`,
          status: 'VIEWING_SCHEDULED',
          source: 'WEBSITE',
        },
      });

      // 2. Create the Viewing Appointment linked to the Lead
      const appointment = await tx.viewingAppointment.create({
        data: {
          leadId: lead.id,
          propertyId: property.id,
          clientId: session.userId,
          agentId: property.agentId,
          scheduledAt: scheduledDate,
          status: 'SCHEDULED',
          notes: notes || null,
        },
      });

      // 3. Create initial FollowUp note for agent notification
      await tx.followUp.create({
        data: {
          leadId: lead.id,
          agentId: property.agentId,
          note: `Viewing request submitted by client ${session.name} for ${scheduledDate.toLocaleString()}.`,
        },
      });

      return appointment;
    });

    return NextResponse.json(
      { message: 'Viewing appointment requested successfully', appointment: result },
      { status: 201 }
    );
  } catch (error) {
    console.error('Appointments Creation API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
