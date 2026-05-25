import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'AGENT' && session.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const appointment = await db.viewingAppointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    // Business Rule: Agent can only manage own assigned appointments
    if (appointment.agentId !== session.userId && session.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'You are not authorized to update this appointment' },
        { status: 403 }
      );
    }

    const { status } = await req.json();
    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }

    const updated = await db.viewingAppointment.update({
      where: { id },
      data: { status },
    });

    // Automatically add follow-up log to lead notifying about appointment update
    await db.followUp.create({
      data: {
        leadId: appointment.leadId,
        agentId: session.userId,
        note: `Viewing appointment status updated to ${status}.`,
      },
    });

    return NextResponse.json({
      message: 'Appointment status updated successfully',
      appointment: updated,
    });
  } catch (error) {
    console.error('Update Appointment status error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
