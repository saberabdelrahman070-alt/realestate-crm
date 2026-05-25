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
    const { assignedAgentId } = body;

    const lead = await db.lead.findUnique({
      where: { id },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    const updated = await db.lead.update({
      where: { id },
      data: { assignedAgentId: assignedAgentId || null },
    });

    // Automatically post a notification follow-up log
    if (assignedAgentId) {
      const agent = await db.user.findUnique({
        where: { id: assignedAgentId },
        select: { name: true },
      });

      await db.followUp.create({
        data: {
          leadId: id,
          agentId: assignedAgentId,
          note: `Lead reassigned by Administrator to broker ${agent?.name || 'Agent'}.`,
        },
      });
    }

    return NextResponse.json({
      message: 'Lead agent assignment updated successfully',
      lead: updated,
    });
  } catch (error) {
    console.error('Lead Assignment API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
