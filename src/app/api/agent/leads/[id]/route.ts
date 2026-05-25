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
    const lead = await db.lead.findUnique({
      where: { id },
      include: { property: true },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Business Rule: Agent can only manage assigned leads (Admin can manage any)
    if (lead.assignedAgentId !== session.userId && session.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'You are not authorized to manage this lead' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { status, note, nextFollowUpAt } = body;

    // We can do two things: update status (and close deal if status is CLOSED) or add follow-up note
    const result = await db.$transaction(async (tx) => {
      let updatedLead: any = lead;

      // 1. If status is being updated
      if (status && status !== lead.status) {
        updatedLead = await tx.lead.update({
          where: { id },
          data: { status },
        });

        // Add automatic follow-up timeline log for status change
        await tx.followUp.create({
          data: {
            leadId: id,
            agentId: session.userId,
            note: `Status updated from ${lead.status} to ${status}.`,
          },
        });

        // 2. Business Rule: Deal can only be created from a lead with CLOSED status.
        if (status === 'CLOSED') {
          // Check if a deal already exists for this lead
          const existingDeal = await tx.deal.findFirst({
            where: { leadId: id },
          });

          if (!existingDeal) {
            // Calculate commission estimate
            // Sale: 2.5% commission. Rent: 1 month's rent (100% of price)
            const isSale = lead.property.listingType === 'SALE';
            const commission = isSale
              ? lead.property.price * 0.025
              : lead.property.price;

            // Create Deal record
            await tx.deal.create({
              data: {
                propertyId: lead.propertyId,
                agentId: session.userId,
                clientId: lead.clientId,
                leadId: id,
                dealType: isSale ? 'SALE' : 'RENT',
                finalPrice: lead.property.price,
                commission,
              },
            });

            // Update Property Status to SOLD or RENTED
            await tx.property.update({
              where: { id: lead.propertyId },
              data: {
                status: isSale ? 'SOLD' : 'RENTED',
              },
            });

            // Log another timeline entry for the deal closure
            await tx.followUp.create({
              data: {
                leadId: id,
                agentId: session.userId,
                note: `Deal closed out successfully! Estimated commission log created: ${commission.toLocaleString()} EGP.`,
              },
            });
          }
        }
      }

      // 3. If a follow-up note is being added
      if (note) {
        await tx.followUp.create({
          data: {
            leadId: id,
            agentId: session.userId,
            note,
            nextFollowUpAt: nextFollowUpAt ? new Date(nextFollowUpAt) : null,
          },
        });
      }

      return updatedLead;
    });

    return NextResponse.json({
      message: 'Lead updated successfully',
      lead: result,
    });
  } catch (error) {
    console.error('Lead Action API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
