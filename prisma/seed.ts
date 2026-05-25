import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const UserRole = {
  CLIENT: 'CLIENT',
  AGENT: 'AGENT',
  ADMIN: 'ADMIN',
} as const;

const AgentStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;

const ListingType = {
  SALE: 'SALE',
  RENT: 'RENT',
} as const;

const PropertyType = {
  APARTMENT: 'APARTMENT',
  VILLA: 'VILLA',
  OFFICE: 'OFFICE',
  STUDIO: 'STUDIO',
  LAND: 'LAND',
  COMMERCIAL: 'COMMERCIAL',
} as const;

const PropertyStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SOLD: 'SOLD',
  RENTED: 'RENTED',
  INACTIVE: 'INACTIVE',
} as const;

const LeadStatus = {
  NEW: 'NEW',
  CONTACTED: 'CONTACTED',
  VIEWING_SCHEDULED: 'VIEWING_SCHEDULED',
  NEGOTIATING: 'NEGOTIATING',
  CLOSED: 'CLOSED',
  LOST: 'LOST',
} as const;

const LeadSource = {
  WEBSITE: 'WEBSITE',
  PHONE: 'PHONE',
  WHATSAPP: 'WHATSAPP',
  REFERRAL: 'REFERRAL',
  SOCIAL_MEDIA: 'SOCIAL_MEDIA',
} as const;

const AppointmentStatus = {
  SCHEDULED: 'SCHEDULED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
} as const;

const DealType = {
  SALE: 'SALE',
  RENT: 'RENT',
} as const;

async function main() {
  console.log('Clearing database...');
  await prisma.deal.deleteMany({});
  await prisma.savedProperty.deleteMany({});
  await prisma.followUp.deleteMany({});
  await prisma.viewingAppointment.deleteMany({});
  await prisma.lead.deleteMany({});
  await prisma.propertyAmenity.deleteMany({});
  await prisma.amenity.deleteMany({});
  await prisma.propertyImage.deleteMany({});
  await prisma.property.deleteMany({});
  await prisma.location.deleteMany({});
  await prisma.propertyCategory.deleteMany({});
  await prisma.agentProfile.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding users...');
  const salt = bcrypt.genSaltSync(10);
  const adminPassword = bcrypt.hashSync('Admin123456', salt);
  const agentPassword = bcrypt.hashSync('Agent123456', salt);
  const clientPassword = bcrypt.hashSync('Client123456', salt);

  // Admin Account
  const admin = await prisma.user.create({
    data: {
      name: 'Admin Manager',
      email: 'admin@realestatecrm.dev',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      phone: '+201000000001',
      avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop'
    }
  });

  // Approved Agents
  const agent1 = await prisma.user.create({
    data: {
      name: 'Sarah Connor',
      email: 'agent@realestatecrm.dev',
      passwordHash: agentPassword,
      role: UserRole.AGENT,
      phone: '+201000000002',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop',
      agentProfile: {
        create: {
          bio: 'Sarah has over 8 years of experience in the luxury residential sales sector in Sheikh Zayed and New Cairo. Passionate about helping families find their dream homes.',
          specialization: 'Luxury Residential',
          licenseNumber: 'RE-LIC-98472',
          experienceYears: 8,
          status: AgentStatus.APPROVED
        }
      }
    }
  });

  const agent2 = await prisma.user.create({
    data: {
      name: 'Michael Scott',
      email: 'agent2@realestatecrm.dev',
      passwordHash: agentPassword,
      role: UserRole.AGENT,
      phone: '+201000000003',
      avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop',
      agentProfile: {
        create: {
          bio: 'Michael specializes in commercial offices, showrooms, and retail rentals in Maadi and Nasr City. A negotiator with a 100% close rate on commercial listings.',
          specialization: 'Commercial Real Estate',
          licenseNumber: 'RE-LIC-10394',
          experienceYears: 5,
          status: AgentStatus.APPROVED
        }
      }
    }
  });

  // Pending Agent (Agent 3)
  const agent3 = await prisma.user.create({
    data: {
      name: 'Dwight Schrute',
      email: 'agent3@realestatecrm.dev',
      passwordHash: agentPassword,
      role: UserRole.AGENT,
      phone: '+201000000004',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
      agentProfile: {
        create: {
          bio: 'Dwight has a massive agricultural listing portfolio. Eager to expand into suburban residential sales and commercial land development.',
          specialization: 'Farmland & Land plots',
          licenseNumber: 'RE-LIC-20489',
          experienceYears: 3,
          status: AgentStatus.PENDING
        }
      }
    }
  });

  // Clients
  const client1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'client@realestatecrm.dev',
      passwordHash: clientPassword,
      role: UserRole.CLIENT,
      phone: '+201111111111',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop'
    }
  });

  const client2 = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'client2@realestatecrm.dev',
      passwordHash: clientPassword,
      role: UserRole.CLIENT,
      phone: '+201111111112',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop'
    }
  });

  console.log('Seeding categories...');
  const categoryNames = [
    { name: 'Residential', slug: 'residential', description: 'Homes, villas, apartments for living.' },
    { name: 'Commercial', slug: 'commercial', description: 'Retail shops, offices, warehouses, and office buildings.' },
    { name: 'Luxury', slug: 'luxury', description: 'Premium penthouses, beach houses, high-end villas.' },
    { name: 'New Developments', slug: 'new-developments', description: 'Off-plan developments, compound pre-launches.' },
    { name: 'Rentals', slug: 'rentals', description: 'Vibrant rental portfolio for short/long term stays.' }
  ];
  const categories: Record<string, any> = {};
  for (const cat of categoryNames) {
    categories[cat.slug] = await prisma.propertyCategory.create({ data: cat });
  }

  console.log('Seeding locations...');
  const locationList = [
    { city: 'Cairo', neighborhood: 'New Cairo', address: 'Fifth Settlement, Golden Square' },
    { city: 'Giza', neighborhood: 'Sheikh Zayed', address: 'Beverly Hills Compound' },
    { city: 'Cairo', neighborhood: 'Maadi', address: 'Degla, Road 9' },
    { city: 'Cairo', neighborhood: 'Nasr City', address: 'Abbas El Akkad St.' },
    { city: 'Giza', neighborhood: '6th of October', address: 'West Somid Area' }
  ];
  const locations: any[] = [];
  for (const loc of locationList) {
    const dbLoc = await prisma.location.create({ data: loc });
    locations.push(dbLoc);
  }

  console.log('Seeding amenities...');
  const amenityNames = [
    { name: 'Balcony', slug: 'balcony' },
    { name: 'Parking', slug: 'parking' },
    { name: 'Elevator', slug: 'elevator' },
    { name: 'Security', slug: 'security' },
    { name: 'Garden', slug: 'garden' },
    { name: 'Pool', slug: 'pool' },
    { name: 'Gym', slug: 'gym' },
    { name: 'Central AC', slug: 'central-ac' },
    { name: 'Furnished', slug: 'furnished' },
    { name: 'Near Metro', slug: 'near-metro' }
  ];
  const amenities: Record<string, any> = {};
  for (const am of amenityNames) {
    amenities[am.slug] = await prisma.amenity.create({ data: am });
  }

  console.log('Seeding properties...');
  const propertiesData = [
    {
      title: 'Modern Apartment in New Cairo',
      slug: 'modern-apartment-in-new-cairo',
      description: 'A gorgeous modern apartment in the heart of New Cairo, Golden Square. Features high-end finishes, double-glazed windows, and a panoramic view of the park.',
      price: 4500000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.APARTMENT,
      status: PropertyStatus.APPROVED,
      bedrooms: 3,
      bathrooms: 2,
      areaSqm: 180,
      parkingSpaces: 1,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'residential',
      locationIndex: 0,
      amenitySlugs: ['balcony', 'parking', 'security', 'elevator']
    },
    {
      title: 'Luxury Villa in Sheikh Zayed',
      slug: 'luxury-villa-in-sheikh-zayed',
      description: 'Stunning premium villa in Sheikh Zayed, fully landscaped garden, custom pool, and detached guesthouse. Security system, central AC, state of the art finishes.',
      price: 18500000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.VILLA,
      status: PropertyStatus.APPROVED,
      bedrooms: 5,
      bathrooms: 5,
      areaSqm: 450,
      parkingSpaces: 3,
      furnished: true,
      imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'luxury',
      locationIndex: 1,
      amenitySlugs: ['pool', 'garden', 'parking', 'security', 'central-ac', 'furnished']
    },
    {
      title: 'Furnished Studio in Maadi',
      slug: 'furnished-studio-in-maadi',
      description: 'Cozy fully furnished studio situated in the quiet green street of Degla, Maadi. Walking distance to Metro, fully integrated smart appliances.',
      price: 12000,
      listingType: ListingType.RENT,
      propertyType: PropertyType.STUDIO,
      status: PropertyStatus.APPROVED,
      bedrooms: 1,
      bathrooms: 1,
      areaSqm: 65,
      parkingSpaces: 0,
      furnished: true,
      imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&fit=crop',
      agentId: agent2.id,
      categorySlug: 'rentals',
      locationIndex: 2,
      amenitySlugs: ['furnished', 'near-metro', 'security', 'balcony']
    },
    {
      title: 'Commercial Office in Nasr City',
      slug: 'commercial-office-in-nasr-city',
      description: 'Fully finished corporate office on Abbas El Akkad street. High-speed fiber internet, elevator, central AC, and excellent foot traffic visibility.',
      price: 60000,
      listingType: ListingType.RENT,
      propertyType: PropertyType.OFFICE,
      status: PropertyStatus.APPROVED,
      bedrooms: 0,
      bathrooms: 2,
      areaSqm: 220,
      parkingSpaces: 2,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&fit=crop',
      agentId: agent2.id,
      categorySlug: 'commercial',
      locationIndex: 3,
      amenitySlugs: ['central-ac', 'parking', 'elevator', 'security']
    },
    {
      title: 'Family Apartment in 6th of October',
      slug: 'family-apartment-in-6th-of-october',
      description: 'Spacious family apartment located in West Somid, 6th of October. Offers quiet residential living, large private garden, and private entrance.',
      price: 3200000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.APARTMENT,
      status: PropertyStatus.APPROVED,
      bedrooms: 4,
      bathrooms: 3,
      areaSqm: 240,
      parkingSpaces: 2,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'residential',
      locationIndex: 4,
      amenitySlugs: ['garden', 'parking', 'security']
    },
    // Sold / Rented
    {
      title: 'Sold Out Penthouse in New Cairo',
      slug: 'sold-out-penthouse-in-new-cairo',
      description: 'Sold property example. Penthouse with premium private roof terrace and jacuzzi, sold for record prices in 2026.',
      price: 7800000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.APARTMENT,
      status: PropertyStatus.SOLD,
      bedrooms: 3,
      bathrooms: 3,
      areaSqm: 310,
      parkingSpaces: 2,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'luxury',
      locationIndex: 0,
      amenitySlugs: ['pool', 'balcony', 'parking', 'elevator', 'security']
    },
    {
      title: 'Leased Office Space in Sheikh Zayed',
      slug: 'leased-office-space-in-sheikh-zayed',
      description: 'Rented office example. Prime location in Beverly Hills business district, currently leased.',
      price: 45000,
      listingType: ListingType.RENT,
      propertyType: PropertyType.OFFICE,
      status: PropertyStatus.RENTED,
      bedrooms: 0,
      bathrooms: 1,
      areaSqm: 120,
      parkingSpaces: 1,
      furnished: true,
      imageUrl: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&fit=crop',
      agentId: agent2.id,
      categorySlug: 'commercial',
      locationIndex: 1,
      amenitySlugs: ['central-ac', 'parking', 'furnished']
    },
    // At least 3 Pending properties
    {
      title: 'Cozy Townhouse in New Cairo',
      slug: 'cozy-townhouse-in-new-cairo',
      description: 'Pending admin approval. Clean cozy townhouse in a newly established compound in Fifth Settlement. Fully custom kitchen.',
      price: 8900000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.VILLA,
      status: PropertyStatus.PENDING,
      bedrooms: 3,
      bathrooms: 3,
      areaSqm: 280,
      parkingSpaces: 2,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'new-developments',
      locationIndex: 0,
      amenitySlugs: ['garden', 'parking', 'security']
    },
    {
      title: 'Co-working Office Suite in Maadi',
      slug: 'co-working-office-suite-in-maadi',
      description: 'Pending admin approval. Great commercial office suite suitable for small tech startup or co-working space. High floor.',
      price: 35000,
      listingType: ListingType.RENT,
      propertyType: PropertyType.OFFICE,
      status: PropertyStatus.PENDING,
      bedrooms: 0,
      bathrooms: 2,
      areaSqm: 150,
      parkingSpaces: 1,
      furnished: true,
      imageUrl: 'https://images.unsplash.com/photo-1531973576160-7125cd663d86?w=800&fit=crop',
      agentId: agent2.id,
      categorySlug: 'commercial',
      locationIndex: 2,
      amenitySlugs: ['central-ac', 'elevator', 'furnished']
    },
    {
      title: 'Stunning Beach View Apartment in October',
      slug: 'stunning-beach-view-apartment-in-october',
      description: 'Pending admin approval. Modern development with artificial lagoons and sandy beach design in October.',
      price: 4900000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.APARTMENT,
      status: PropertyStatus.PENDING,
      bedrooms: 2,
      bathrooms: 2,
      areaSqm: 140,
      parkingSpaces: 1,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'new-developments',
      locationIndex: 4,
      amenitySlugs: ['pool', 'gym', 'parking', 'balcony']
    },
    // At least 1 Rejected property
    {
      title: 'Dilapidated Warehouse in Nasr City',
      slug: 'dilapidated-warehouse-in-nasr-city',
      description: 'Rejected by admin due to safety concerns and lack of fire safety certificates in Nasr City.',
      price: 2500000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.COMMERCIAL,
      status: PropertyStatus.REJECTED,
      bedrooms: 0,
      bathrooms: 1,
      areaSqm: 500,
      parkingSpaces: 4,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&fit=crop',
      agentId: agent2.id,
      categorySlug: 'commercial',
      locationIndex: 3,
      amenitySlugs: ['parking']
    },
    // Approved items to complete 20 properties
    {
      title: 'Premium Studio in Sheikh Zayed',
      slug: 'premium-studio-in-sheikh-zayed',
      description: 'Stylish studio with smart home controls, automated blinds, and high-end pool view terrace.',
      price: 2500000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.STUDIO,
      status: PropertyStatus.APPROVED,
      bedrooms: 1,
      bathrooms: 1,
      areaSqm: 75,
      parkingSpaces: 1,
      furnished: true,
      imageUrl: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'luxury',
      locationIndex: 1,
      amenitySlugs: ['furnished', 'pool', 'gym', 'central-ac']
    },
    {
      title: 'Prime Land plot in Sheikh Zayed',
      slug: 'prime-land-plot-in-sheikh-zayed',
      description: '1000 sqm zoning approved for luxury residential building. Corner lot with high accessibility.',
      price: 12000000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.LAND,
      status: PropertyStatus.APPROVED,
      bedrooms: 0,
      bathrooms: 0,
      areaSqm: 1000,
      parkingSpaces: 0,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'residential',
      locationIndex: 1,
      amenitySlugs: ['security']
    },
    {
      title: 'Luxury Office Building in New Cairo',
      slug: 'luxury-office-building-in-new-cairo',
      description: 'Entire three-story corporate HQ building with modular workspace layout, dynamic boards, cafeteria.',
      price: 180000,
      listingType: ListingType.RENT,
      propertyType: PropertyType.COMMERCIAL,
      status: PropertyStatus.APPROVED,
      bedrooms: 0,
      bathrooms: 6,
      areaSqm: 1200,
      parkingSpaces: 10,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&fit=crop',
      agentId: agent2.id,
      categorySlug: 'commercial',
      locationIndex: 0,
      amenitySlugs: ['central-ac', 'elevator', 'parking', 'security', 'gym']
    },
    {
      title: 'High-end Duplex in Nasr City',
      slug: 'high-end-duplex-in-nasr-city',
      description: 'Immaculate duplex apartment boasting customized woodwork, private mini-theater and a sky patio.',
      price: 6800000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.APARTMENT,
      status: PropertyStatus.APPROVED,
      bedrooms: 4,
      bathrooms: 4,
      areaSqm: 320,
      parkingSpaces: 2,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'residential',
      locationIndex: 3,
      amenitySlugs: ['balcony', 'parking', 'elevator', 'security', 'central-ac']
    },
    {
      title: 'Classic Flat in Degla Maadi',
      slug: 'classic-flat-in-degla-maadi',
      description: 'Fabulous high ceiling apartment styled with classic hardwood floors and leafy garden views in Maadi.',
      price: 25000,
      listingType: ListingType.RENT,
      propertyType: PropertyType.APARTMENT,
      status: PropertyStatus.APPROVED,
      bedrooms: 3,
      bathrooms: 2,
      areaSqm: 200,
      parkingSpaces: 1,
      furnished: true,
      imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&fit=crop',
      agentId: agent2.id,
      categorySlug: 'rentals',
      locationIndex: 2,
      amenitySlugs: ['furnished', 'garden', 'parking', 'security', 'balcony']
    },
    {
      title: 'Sleek Flat near Metro Maadi',
      slug: 'sleek-flat-near-metro-maadi',
      description: 'Super modern, high-tech features throughout, extremely close proximity to the metro station.',
      price: 18000,
      listingType: ListingType.RENT,
      propertyType: PropertyType.APARTMENT,
      status: PropertyStatus.APPROVED,
      bedrooms: 2,
      bathrooms: 2,
      areaSqm: 130,
      parkingSpaces: 0,
      furnished: true,
      imageUrl: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&fit=crop',
      agentId: agent2.id,
      categorySlug: 'rentals',
      locationIndex: 2,
      amenitySlugs: ['furnished', 'near-metro', 'elevator', 'central-ac']
    },
    {
      title: 'Spacious Commercial land October',
      slug: 'spacious-commercial-land-october',
      description: 'Large commercial zoned land. Perfect for warehouse, showroom, or distribution center.',
      price: 24000000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.LAND,
      status: PropertyStatus.APPROVED,
      bedrooms: 0,
      bathrooms: 0,
      areaSqm: 2500,
      parkingSpaces: 0,
      furnished: false,
      imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&fit=crop',
      agentId: agent2.id,
      categorySlug: 'commercial',
      locationIndex: 4,
      amenitySlugs: ['parking', 'security']
    },
    {
      title: 'Stately Villa in New Cairo',
      slug: 'stately-villa-in-new-cairo',
      description: 'Majestic villa featuring royal architecture, high ceilings, custom indoor-gym, and private pool.',
      price: 28000000,
      listingType: ListingType.SALE,
      propertyType: PropertyType.VILLA,
      status: PropertyStatus.APPROVED,
      bedrooms: 6,
      bathrooms: 7,
      areaSqm: 680,
      parkingSpaces: 4,
      furnished: true,
      imageUrl: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'luxury',
      locationIndex: 0,
      amenitySlugs: ['pool', 'gym', 'garden', 'parking', 'security', 'central-ac', 'furnished']
    },
    {
      title: 'Sunny Studio in Sheikh Zayed',
      slug: 'sunny-studio-in-sheikh-zayed',
      description: 'Rent this beautiful top-floor studio filled with natural light, large rooftop balcony in Sheikh Zayed.',
      price: 15000,
      listingType: ListingType.RENT,
      propertyType: PropertyType.STUDIO,
      status: PropertyStatus.APPROVED,
      bedrooms: 1,
      bathrooms: 1,
      areaSqm: 80,
      parkingSpaces: 1,
      furnished: true,
      imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&fit=crop',
      agentId: agent1.id,
      categorySlug: 'rentals',
      locationIndex: 1,
      amenitySlugs: ['furnished', 'balcony', 'parking', 'central-ac']
    }
  ];

  const dbProperties: any[] = [];
  for (const p of propertiesData) {
    const category = categories[p.categorySlug];
    const location = locations[p.locationIndex];

    const dbProp = await prisma.property.create({
      data: {
        title: p.title,
        slug: p.slug,
        description: p.description,
        price: p.price,
        listingType: p.listingType,
        propertyType: p.propertyType,
        status: p.status,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        areaSqm: p.areaSqm,
        parkingSpaces: p.parkingSpaces,
        furnished: p.furnished,
        imageUrl: p.imageUrl,
        agentId: p.agentId,
        categoryId: category.id,
        locationId: location.id,
        images: {
          create: [
            { imageUrl: p.imageUrl, altText: p.title, order: 0 },
            { imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&fit=crop', altText: p.title + ' Interior 1', order: 1 },
            { imageUrl: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=800&fit=crop', altText: p.title + ' Interior 2', order: 2 }
          ]
        }
      }
    });

    // Seed property amenities
    for (const amSlug of p.amenitySlugs) {
      const am = amenities[amSlug];
      await prisma.propertyAmenity.create({
        data: {
          propertyId: dbProp.id,
          amenityId: am.id
        }
      });
    }

    dbProperties.push(dbProp);
  }

  console.log('Seeding saved properties...');
  // 5 saved properties
  await prisma.savedProperty.create({ data: { userId: client1.id, propertyId: dbProperties[0].id } });
  await prisma.savedProperty.create({ data: { userId: client1.id, propertyId: dbProperties[1].id } });
  await prisma.savedProperty.create({ data: { userId: client1.id, propertyId: dbProperties[2].id } });
  await prisma.savedProperty.create({ data: { userId: client2.id, propertyId: dbProperties[2].id } });
  await prisma.savedProperty.create({ data: { userId: client2.id, propertyId: dbProperties[3].id } });

  console.log('Seeding leads...');
  const leadsData = [
    {
      clientId: client1.id,
      propertyIndex: 0, // Modern Apartment in New Cairo
      assignedAgentId: agent1.id,
      name: 'John Doe',
      email: 'client@realestatecrm.dev',
      phone: '+201111111111',
      message: 'I am highly interested in the 3-bedroom apartment in New Cairo. Can we negotiate the price?',
      status: LeadStatus.NEGOTIATING,
      source: LeadSource.WEBSITE
    },
    {
      clientId: client1.id,
      propertyIndex: 1, // Luxury Villa in Sheikh Zayed
      assignedAgentId: agent1.id,
      name: 'John Doe',
      email: 'client@realestatecrm.dev',
      phone: '+201111111111',
      message: 'Can I schedule a viewing this Friday afternoon for the Luxury Villa?',
      status: LeadStatus.VIEWING_SCHEDULED,
      source: LeadSource.WEBSITE
    },
    {
      clientId: client2.id,
      propertyIndex: 2, // Furnished Studio in Maadi
      assignedAgentId: agent2.id,
      name: 'Jane Smith',
      email: 'client2@realestatecrm.dev',
      phone: '+201111111112',
      message: 'Looking to rent this Maadi studio starting from June 1st.',
      status: LeadStatus.CONTACTED,
      source: LeadSource.WHATSAPP
    },
    {
      clientId: null,
      propertyIndex: 3, // Commercial Office in Nasr City
      assignedAgentId: agent2.id,
      name: 'Robert Vance',
      email: 'robert@vanceair.com',
      phone: '+201555555555',
      message: 'Vance Refrigeration is looking to lease the Nasr City office.',
      status: LeadStatus.CLOSED,
      source: LeadSource.PHONE
    },
    {
      clientId: client2.id,
      propertyIndex: 4, // Family Apartment in October
      assignedAgentId: agent1.id,
      name: 'Jane Smith',
      email: 'client2@realestatecrm.dev',
      phone: '+201111111112',
      message: 'Is the price on West Somid flat negotiable? I want to pay in installments.',
      status: LeadStatus.NEW,
      source: LeadSource.SOCIAL_MEDIA
    },
    {
      clientId: null,
      propertyIndex: 12, // Land plot Sheikh Zayed
      assignedAgentId: agent1.id,
      name: 'Arthur Dent',
      email: 'arthur@hitchhiker.com',
      phone: '+201888888888',
      message: 'Is the zoning permit fully cleared? I am looking to purchase immediately.',
      status: LeadStatus.CLOSED,
      source: LeadSource.REFERRAL
    },
    {
      clientId: null,
      propertyIndex: 2, // Maadi Studio
      assignedAgentId: agent2.id,
      name: 'Ford Prefect',
      email: 'ford@guide.com',
      phone: '+201999999999',
      message: 'Need a rental place for 2 weeks only.',
      status: LeadStatus.LOST,
      source: LeadSource.WEBSITE
    },
    {
      clientId: client1.id,
      propertyIndex: 11, // Premium Studio Zayed
      assignedAgentId: agent1.id,
      name: 'John Doe',
      email: 'client@realestatecrm.dev',
      phone: '+201111111111',
      message: 'I want to buy this studio as an investment property. Let us discuss the rental yield.',
      status: LeadStatus.CLOSED,
      source: LeadSource.WEBSITE
    },
    {
      clientId: null,
      propertyIndex: 14, // High end Duplex Nasr City
      assignedAgentId: agent1.id,
      name: 'Lois Lane',
      email: 'lois@dailyplanet.com',
      phone: '+201234567890',
      message: 'Looking for a flat with top level security. Will call tomorrow.',
      status: LeadStatus.NEW,
      source: LeadSource.PHONE
    },
    {
      clientId: null,
      propertyIndex: 15, // Maadi Classic Flat
      assignedAgentId: agent2.id,
      name: 'Clark Kent',
      email: 'clark@dailyplanet.com',
      phone: '+201234567891',
      message: 'I would like to know if pets are allowed in this rented flat.',
      status: LeadStatus.CONTACTED,
      source: LeadSource.WEBSITE
    }
  ];

  const dbLeads: any[] = [];
  for (const l of leadsData) {
    const prop = dbProperties[l.propertyIndex];
    const dbLead = await prisma.lead.create({
      data: {
        clientId: l.clientId,
        propertyId: prop.id,
        assignedAgentId: l.assignedAgentId,
        name: l.name,
        email: l.email,
        phone: l.phone,
        message: l.message,
        status: l.status,
        source: l.source
      }
    });
    dbLeads.push(dbLead);
  }

  console.log('Seeding viewing appointments...');
  const appointmentsData = [
    {
      leadIndex: 1, // John Doe Villa
      propertyIndex: 1,
      clientId: client1.id,
      agentId: agent1.id,
      scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // in 2 days
      status: AppointmentStatus.SCHEDULED,
      notes: 'John Doe wants to see the backyard landscaping and electrical box.'
    },
    {
      leadIndex: 2, // Jane Smith Maadi Rent
      propertyIndex: 2,
      clientId: client2.id,
      agentId: agent2.id,
      scheduledAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // in 1 day
      status: AppointmentStatus.SCHEDULED,
      notes: 'Jane requested a virtual viewing first if possible.'
    },
    {
      leadIndex: 3, // Vance Nasr City Office
      propertyIndex: 3,
      clientId: null,
      agentId: agent2.id,
      scheduledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      status: AppointmentStatus.COMPLETED,
      notes: 'Robert Vance inspected the HVAC. Happy with results.'
    },
    {
      leadIndex: 5, // Land plot Zayed
      propertyIndex: 12,
      clientId: null,
      agentId: agent1.id,
      scheduledAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      status: AppointmentStatus.COMPLETED,
      notes: 'Surveyor accompanied to verify coordinates.'
    },
    {
      leadIndex: 6, // Ford Prefect Studio Lost
      propertyIndex: 2,
      clientId: null,
      agentId: agent2.id,
      scheduledAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      status: AppointmentStatus.CANCELLED,
      notes: 'Client cancelled because dates changed.'
    },
    {
      leadIndex: 7, // John Doe Premium Studio Closed
      propertyIndex: 11,
      clientId: client1.id,
      agentId: agent1.id,
      scheduledAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
      status: AppointmentStatus.COMPLETED,
      notes: 'Inspected bedroom closets. Satisfied.'
    }
  ];

  for (const app of appointmentsData) {
    const lead = dbLeads[app.leadIndex];
    const property = dbProperties[app.propertyIndex];
    await prisma.viewingAppointment.create({
      data: {
        leadId: lead.id,
        propertyId: property.id,
        clientId: app.clientId,
        agentId: app.agentId,
        scheduledAt: app.scheduledAt,
        status: app.status,
        notes: app.notes
      }
    });
  }

  console.log('Seeding follow-ups...');
  const followUpsData = [
    { leadIndex: 0, agentId: agent1.id, note: 'Discussed price of New Cairo apartment. John offered 4.2M EGP. Discussing with developer.', next: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000) },
    { leadIndex: 1, agentId: agent1.id, note: 'Confirmed scheduled viewing for the Sheikh Zayed Villa. Sent compound gate entry coordinates.', next: null },
    { leadIndex: 2, agentId: agent2.id, note: 'Sent Jane the tenancy agreement template via email.', next: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
    { leadIndex: 3, agentId: agent2.id, note: 'Robert approved final contract clauses. Preparing signature.', next: null },
    { leadIndex: 4, agentId: agent1.id, note: 'Tried calling Jane. No response, sent follow-up WhatsApp introduction.', next: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
    { leadIndex: 5, agentId: agent1.id, note: 'Arthur Dent signed the purchase letter of intent.', next: null },
    { leadIndex: 7, agentId: agent1.id, note: 'John Doe made the 10% down payment deposit for Zayed Studio.', next: null },
    { leadIndex: 9, agentId: agent2.id, note: 'Called ClarkKent. He asked if there is fiber optic available. Confirmed yes.', next: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000) }
  ];

  for (const f of followUpsData) {
    const lead = dbLeads[f.leadIndex];
    await prisma.followUp.create({
      data: {
        leadId: lead.id,
        agentId: f.agentId,
        note: f.note,
        nextFollowUpAt: f.next
      }
    });
  }

  console.log('Seeding deals...');
  const dealsData = [
    {
      propertyIndex: 3, // Commercial Office Nasr City
      agentId: agent2.id,
      clientId: null,
      leadIndex: 3,
      dealType: DealType.RENT,
      finalPrice: 60000,
      commission: 60000 * 0.1
    },
    {
      propertyIndex: 12, // Land plot Sheikh Zayed
      agentId: agent1.id,
      clientId: null,
      leadIndex: 5,
      dealType: DealType.SALE,
      finalPrice: 12000000,
      commission: 12000000 * 0.025
    },
    {
      propertyIndex: 11, // Zayed Premium Studio
      agentId: agent1.id,
      clientId: client1.id,
      leadIndex: 7,
      dealType: DealType.SALE,
      finalPrice: 2400000,
      commission: 2400000 * 0.025
    }
  ];

  for (const d of dealsData) {
    const prop = dbProperties[d.propertyIndex];
    const lead = dbLeads[d.leadIndex];

    await prisma.deal.create({
      data: {
        propertyId: prop.id,
        agentId: d.agentId,
        clientId: d.clientId,
        leadId: lead.id,
        dealType: d.dealType,
        finalPrice: d.finalPrice,
        commission: d.commission,
        closedAt: new Date()
      }
    });

    // Update Property Status to SOLD or RENTED based on deal
    await prisma.property.update({
      where: { id: prop.id },
      data: {
        status: d.dealType === DealType.SALE ? PropertyStatus.SOLD : PropertyStatus.RENTED
      }
    });
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
