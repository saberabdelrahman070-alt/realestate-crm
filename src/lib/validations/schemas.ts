import { z } from 'zod';

// AUTH SCHEMAS
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  role: z.enum(['CLIENT', 'AGENT']),
  // Agent specific fields (only required if role is AGENT)
  bio: z.string().optional(),
  specialization: z.string().optional(),
  experienceYears: z.coerce.number().int().nonnegative().optional(),
  licenseNumber: z.string().optional(),
}).refine(
  (data) => {
    if (data.role === 'AGENT') {
      return !!data.bio && !!data.specialization && (data.experienceYears !== undefined && data.experienceYears >= 0);
    }
    return true;
  },
  {
    message: 'Bio, specialization, and years of experience are required for agent registrations',
    path: ['bio'], // Will attach error to bio field
  }
);

// PROPERTY SCHEMA
export const propertySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.coerce.number().positive('Price must be a positive number'),
  listingType: z.enum(['SALE', 'RENT']),
  propertyType: z.enum(['APARTMENT', 'VILLA', 'OFFICE', 'STUDIO', 'LAND', 'COMMERCIAL']),
  bedrooms: z.coerce.number().int().nonnegative('Bedrooms cannot be negative'),
  bathrooms: z.coerce.number().int().nonnegative('Bathrooms cannot be negative'),
  areaSqm: z.coerce.number().positive('Area must be a positive number'),
  parkingSpaces: z.coerce.number().int().nonnegative('Parking spaces cannot be negative'),
  furnished: z.boolean().default(false),
  imageUrl: z.string().url('Please enter a valid image URL').optional().or(z.string().length(0)),
  categoryId: z.string().min(1, 'Please select a property category'),
  locationId: z.string().min(1, 'Please select a location'),
});

// LEAD / INQUIRY SCHEMA
export const leadSchema = z.object({
  propertyId: z.string().min(1, 'Property ID is required'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Phone number is required (at least 10 digits)'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  source: z.enum(['WEBSITE', 'PHONE', 'WHATSAPP', 'REFERRAL', 'SOCIAL_MEDIA']).default('WEBSITE'),
});

// APPOINTMENT SCHEMA
export const appointmentSchema = z.object({
  leadId: z.string().min(1, 'Lead is required'),
  propertyId: z.string().min(1, 'Property is required'),
  agentId: z.string().min(1, 'Agent is required'),
  scheduledAt: z.string().refine((val) => {
    const date = new Date(val);
    return !isNaN(date.getTime()) && date.getTime() > Date.now();
  }, {
    message: 'Viewing appointment date must be in the future',
  }),
  notes: z.string().optional(),
});

// FOLLOW-UP SCHEMA
export const followUpSchema = z.object({
  leadId: z.string().min(1, 'Lead is required'),
  note: z.string().min(5, 'Note must be at least 5 characters'),
  nextFollowUpAt: z.string().optional().refine((val) => {
    if (!val) return true;
    const date = new Date(val);
    return !isNaN(date.getTime()) && date.getTime() > Date.now();
  }, {
    message: 'Next follow-up date must be in the future',
  }),
});

// AGENT PROFILE SCHEMA
export const agentProfileSchema = z.object({
  bio: z.string().min(20, 'Bio must be at least 20 characters'),
  specialization: z.string().min(3, 'Specialization must be at least 3 characters'),
  licenseNumber: z.string().optional(),
  experienceYears: z.coerce.number().int().nonnegative('Experience years cannot be negative'),
});
