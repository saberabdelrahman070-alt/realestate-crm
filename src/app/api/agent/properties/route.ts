import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { propertySchema } from '@/lib/validations/schemas';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'AGENT' && session.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const result = propertySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      price,
      listingType,
      propertyType,
      bedrooms,
      bathrooms,
      areaSqm,
      parkingSpaces,
      furnished,
      imageUrl,
      categoryId,
      locationId,
    } = result.data;

    // Generate unique slug from title
    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    let slug = baseSlug;
    let count = 1;
    while (true) {
      const existing = await db.property.findUnique({ where: { slug } });
      if (!existing) break;
      slug = `${baseSlug}-${count++}`;
    }

    // Create property in PENDING state (requires admin approval)
    const property = await db.property.create({
      data: {
        agentId: session.userId,
        categoryId,
        locationId,
        title,
        slug,
        description,
        price,
        listingType,
        propertyType,
        status: 'PENDING', // Core business rule: agents listings are PENDING by default
        bedrooms: bedrooms || 0,
        bathrooms: bathrooms || 0,
        areaSqm,
        parkingSpaces: parkingSpaces || 0,
        furnished: furnished || false,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&fit=crop',
      },
    });

    return NextResponse.json(
      { message: 'Property created successfully and is pending admin approval.', property },
      { status: 201 }
    );
  } catch (error) {
    console.error('Property Creation API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
