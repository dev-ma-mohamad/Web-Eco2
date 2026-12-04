import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface VisaDocumentItem {
  name: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface FlightPassengerItem {
  fullName: string;
  passportNumber: string;
  nationality: string;
  dateOfBirth: string;
}

export interface OrderLineItem {
  listingId: number;
  name: string;
  manufacturer: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').default('').notNull(),
  phone: text('phone').default('').notNull(),
  country: text('country').default('').notNull(),
  passportNumber: text('passport_number').default('').notNull(),
  role: text('role').default('customer').notNull(), // 'customer' | 'admin'
  preferredLang: text('preferred_lang').default('en').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const fleetListings = pgTable('fleet_listings', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  manufacturer: text('manufacturer').notNull(),
  domain: text('domain').notNull(), // 'Aircraft' | 'Boats'
  category: text('category').notNull(), // 'Private Jets' | 'Commercial & Regional' | 'Turboprops' | 'Motor Yachts' | 'Catamarans' | 'Sport Boats'
  price: integer('price').notNull(),
  originalPrice: integer('original_price').notNull(),
  discountPercent: integer('discount_percent').default(0).notNull(),
  engines: text('engines').notNull(),
  rangeNm: text('range_nm').notNull(),
  capacity: text('capacity').notNull(),
  speed: text('speed').notNull(),
  lengthOrWingspan: text('length_or_wingspan').notNull(),
  yearBuilt: integer('year_built').default(2025).notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  stock: integer('stock').default(2).notNull(),
  rating: text('rating').default('4.9').notNull(),
  reviewCount: integer('review_count').default(12).notNull(),
  popularity: integer('popularity').default(90).notNull(),
  featured: boolean('featured').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const fleetReviews = pgTable('fleet_reviews', {
  id: serial('id').primaryKey(),
  listingId: integer('listing_id')
    .references(() => fleetListings.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  authorName: text('author_name').notNull(),
  rating: integer('rating').notNull(),
  title: text('title').notNull(),
  comment: text('comment').notNull(),
  verifiedPurchase: boolean('verified_purchase').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const fleetWishlistItems = pgTable('fleet_wishlist_items', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  listingId: integer('listing_id')
    .references(() => fleetListings.id, { onDelete: 'cascade' })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const visaServices = pgTable('visa_services', {
  id: serial('id').primaryKey(),
  countryCode: text('country_code').notNull(),
  countryName: text('country_name').notNull(),
  region: text('region').notNull(),
  visaType: text('visa_type').notNull(),
  processingDays: text('processing_days').notNull(),
  serviceFee: integer('service_fee').notNull(),
  governmentFee: integer('government_fee').notNull(),
  validity: text('validity').notNull(),
  requiredDocuments: jsonb('required_documents').$type<string[]>().notNull(),
  eligibilityNotes: text('eligibility_notes').notNull(),
  active: boolean('active').default(true).notNull(),
});

export const visaApplications = pgTable('visa_applications', {
  id: serial('id').primaryKey(),
  referenceCode: text('reference_code').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  serviceId: integer('service_id')
    .references(() => visaServices.id, { onDelete: 'restrict' })
    .notNull(),
  countryName: text('country_name').notNull(),
  visaType: text('visa_type').notNull(),
  applicantName: text('applicant_name').notNull(),
  applicantEmail: text('applicant_email').notNull(),
  passportNumber: text('passport_number').notNull(),
  nationality: text('nationality').notNull(),
  travelDate: text('travel_date').notNull(),
  purposeNotes: text('purpose_notes').default('').notNull(),
  documents: jsonb('documents').$type<VisaDocumentItem[]>().default([]).notNull(),
  status: text('status').default('Pending').notNull(),
  adminNotes: text('admin_notes').default('').notNull(),
  serviceFee: integer('service_fee').notNull(),
  paymentStatus: text('payment_status').default('Pending Payment').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const flightBookings = pgTable('flight_bookings', {
  id: serial('id').primaryKey(),
  bookingRef: text('booking_ref').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  flightNumber: text('flight_number').notNull(),
  airlineName: text('airline_name').notNull(),
  airlineCode: text('airline_code').notNull(),
  originCity: text('origin_city').notNull(),
  originCode: text('origin_code').notNull(),
  destinationCity: text('destination_city').notNull(),
  destinationCode: text('destination_code').notNull(),
  departureDate: text('departure_date').notNull(),
  returnDate: text('return_date').default('').notNull(),
  departureTime: text('departure_time').notNull(),
  arrivalTime: text('arrival_time').notNull(),
  duration: text('duration').notNull(),
  stops: integer('stops').default(0).notNull(),
  cabinClass: text('cabin_class').notNull(),
  passengersCount: integer('passengers_count').default(1).notNull(),
  passengers: jsonb('passengers').$type<FlightPassengerItem[]>().default([]).notNull(),
  totalPrice: integer('total_price').notNull(),
  isDemoQuote: boolean('is_demo_quote').default(true).notNull(),
  status: text('status').default('Demo Reservation — Pending Confirmation').notNull(),
  paymentStatus: text('payment_status').default('Pending Payment').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  shippingAddress: text('shipping_address').notNull(),
  city: text('city').notNull(),
  country: text('country').notNull(),
  postalCode: text('postal_code').notNull(),
  discountCode: text('discount_code').default('').notNull(),
  discountAmount: integer('discount_amount').default(0).notNull(),
  subtotal: integer('subtotal').notNull(),
  shippingFee: integer('shipping_fee').default(0).notNull(),
  totalAmount: integer('total_amount').notNull(),
  paymentMethod: text('payment_method').notNull(),
  paymentStatus: text('payment_status').default('Pending Payment').notNull(),
  orderStatus: text('order_status').default('Pending Payment').notNull(),
  items: jsonb('items').$type<OrderLineItem[]>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  transactionRef: text('transaction_ref').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  entityType: text('entity_type').notNull(),
  entityId: integer('entity_id').notNull(),
  entityRef: text('entity_ref').notNull(),
  amount: integer('amount').notNull(),
  currency: text('currency').default('USD').notNull(),
  provider: text('provider').notNull(),
  providerSessionId: text('provider_session_id').default('').notNull(),
  status: text('status').default('awaiting_provider').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const discountCodes = pgTable('discount_codes', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  description: text('description').notNull(),
  discountPercent: integer('discount_percent').notNull(),
  minOrderAmount: integer('min_order_amount').default(0).notNull(),
  maxUses: integer('max_uses').default(100).notNull(),
  usedCount: integer('used_count').default(0).notNull(),
  active: boolean('active').default(true).notNull(),
  expiresAt: text('expires_at').default('2027-12-31').notNull(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  language: text('language').default('en').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  visaApplications: many(visaApplications),
  flightBookings: many(flightBookings),
  orders: many(orders),
  fleetWishlistItems: many(fleetWishlistItems),
  transactions: many(transactions),
}));

export const fleetListingsRelations = relations(fleetListings, ({ many }) => ({
  reviews: many(fleetReviews),
}));

export const fleetReviewsRelations = relations(fleetReviews, ({ one }) => ({
  listing: one(fleetListings, {
    fields: [fleetReviews.listingId],
    references: [fleetListings.id],
  }),
}));

export const visaServicesRelations = relations(visaServices, ({ many }) => ({
  applications: many(visaApplications),
}));

export const visaApplicationsRelations = relations(visaApplications, ({ one }) => ({
  user: one(users, {
    fields: [visaApplications.userId],
    references: [users.id],
  }),
  service: one(visaServices, {
    fields: [visaApplications.serviceId],
    references: [visaServices.id],
  }),
}));

export const laptops = pgTable('laptops', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  brand: text('brand').notNull(),
  category: text('category').notNull(),
  price: integer('price').notNull(),
  originalPrice: integer('original_price').notNull(),
  discountPercent: integer('discount_percent').default(0).notNull(),
  processor: text('processor').notNull(),
  ram: text('ram').notNull(),
  storage: text('storage').notNull(),
  graphics: text('graphics').notNull(),
  screenSize: text('screen_size').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  stock: integer('stock').default(10).notNull(),
  rating: text('rating').default('4.8').notNull(),
  reviewCount: integer('review_count').default(18).notNull(),
  popularity: integer('popularity').default(85).notNull(),
  featured: boolean('featured').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const laptopReviews = pgTable('laptop_reviews', {
  id: serial('id').primaryKey(),
  laptopId: integer('laptop_id')
    .references(() => laptops.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  authorName: text('author_name').notNull(),
  rating: integer('rating').notNull(),
  title: text('title').notNull(),
  comment: text('comment').notNull(),
  verifiedPurchase: boolean('verified_purchase').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const wishlistItems = pgTable('wishlist_items', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  laptopId: integer('laptop_id')
    .references(() => laptops.id, { onDelete: 'cascade' })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
