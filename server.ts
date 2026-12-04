import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, asc, desc, eq, gte, ilike, lte, or, sql } from 'drizzle-orm';
import {
  FALLBACK_FLEET_LISTINGS,
  FALLBACK_VISA_SERVICES,
  SEED_DISCOUNTS,
} from './src/data/catalog.ts';
import { db, isDatabaseConfigured } from './src/db/index.ts';
import {
  discountCodes,
  fleetListings,
  fleetReviews,
  fleetWishlistItems,
  flightBookings,
  newsletterSubscribers,
  orders,
  transactions,
  users,
  visaApplications,
  visaServices,
} from './src/db/schema.ts';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import { searchDemoFlights } from './src/lib/flights.ts';
import { getStripeClient, isStripeConfigured } from './src/lib/stripe.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();
app.use(express.json({ limit: '2mb' }));

function filterFallbackFleet(query: Record<string, string>) {
  const {
    q = '',
    domain = '',
    category = '',
    manufacturer = '',
    minPrice = '',
    maxPrice = '',
    inStock = '',
    featured = '',
    sort = 'popular',
  } = query;

  let list = [...FALLBACK_FLEET_LISTINGS];
  if (q.trim()) {
    const lower = q.trim().toLowerCase();
    list = list.filter(
      (item) =>
        item.name.toLowerCase().includes(lower) ||
        item.manufacturer.toLowerCase().includes(lower) ||
        item.engines.toLowerCase().includes(lower) ||
        item.category.toLowerCase().includes(lower) ||
        item.domain.toLowerCase().includes(lower),
    );
  }
  if (domain && domain !== 'All') {
    list = list.filter((item) => item.domain === domain);
  }
  if (category && category !== 'All') {
    list = list.filter((item) => item.category === category);
  }
  if (manufacturer && manufacturer !== 'All') {
    list = list.filter((item) => item.manufacturer === manufacturer);
  }
  if (minPrice && !Number.isNaN(Number(minPrice))) {
    list = list.filter((item) => item.price >= Number(minPrice));
  }
  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    list = list.filter((item) => item.price <= Number(maxPrice));
  }
  if (inStock === 'true') {
    list = list.filter((item) => item.stock >= 1);
  }
  if (featured === 'true') {
    list = list.filter((item) => item.featured);
  }

  if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') list.sort((a, b) => Number(b.rating) - Number(a.rating));
  else if (sort === 'newest') list.sort((a, b) => b.yearBuilt - a.yearBuilt);
  else list.sort((a, b) => b.popularity - a.popularity);

  return list;
}

function filterFallbackVisas(query: Record<string, string>) {
  const { country = '', visaType = '', region = '' } = query;
  let list = [...FALLBACK_VISA_SERVICES];
  if (country.trim()) {
    const lower = country.trim().toLowerCase();
    list = list.filter((v) => v.countryName.toLowerCase().includes(lower));
  }
  if (visaType && visaType !== 'All') {
    list = list.filter((v) => v.visaType === visaType);
  }
  if (region && region !== 'All') {
    list = list.filter((v) => v.region === region);
  }
  return list.sort((a, b) => a.countryName.localeCompare(b.countryName));
}

function generateCode(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${suffix}`;
}

function getBaseUrl(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL.startsWith('http')) {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, stripeConfigured: isStripeConfigured() });
});

// Public Aircraft & Boats Marketplace Catalog
app.get('/api/fleet', async (req, res) => {
  const query = req.query as Record<string, string>;
  try {
    if (!isDatabaseConfigured()) {
      const items = filterFallbackFleet(query);
      res.json({ items, total: items.length });
      return;
    }
    await ensureDatabaseSeeded();
    const {
      q = '',
      domain = '',
      category = '',
      manufacturer = '',
      minPrice = '',
      maxPrice = '',
      inStock = '',
      featured = '',
      sort = 'popular',
    } = query;

    const conditions = [];

    if (q.trim()) {
      const pattern = `%${q.trim()}%`;
      conditions.push(
        or(
          ilike(fleetListings.name, pattern),
          ilike(fleetListings.manufacturer, pattern),
          ilike(fleetListings.engines, pattern),
          ilike(fleetListings.category, pattern),
          ilike(fleetListings.domain, pattern),
        ),
      );
    }

    if (domain && domain !== 'All') {
      conditions.push(eq(fleetListings.domain, domain));
    }
    if (category && category !== 'All') {
      conditions.push(eq(fleetListings.category, category));
    }
    if (manufacturer && manufacturer !== 'All') {
      conditions.push(eq(fleetListings.manufacturer, manufacturer));
    }
    if (minPrice && !Number.isNaN(Number(minPrice))) {
      conditions.push(gte(fleetListings.price, Number(minPrice)));
    }
    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      conditions.push(lte(fleetListings.price, Number(maxPrice)));
    }
    if (inStock === 'true') {
      conditions.push(gte(fleetListings.stock, 1));
    }
    if (featured === 'true') {
      conditions.push(eq(fleetListings.featured, true));
    }

    let orderByClause = desc(fleetListings.popularity);
    if (sort === 'price_asc') orderByClause = asc(fleetListings.price);
    else if (sort === 'price_desc') orderByClause = desc(fleetListings.price);
    else if (sort === 'rating') orderByClause = desc(fleetListings.rating);
    else if (sort === 'newest') orderByClause = desc(fleetListings.yearBuilt);

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const items = await db
      .select()
      .from(fleetListings)
      .where(whereClause)
      .orderBy(orderByClause);

    res.json({ items, total: items.length });
  } catch (error) {
    console.warn('Database unavailable for /api/fleet, serving catalog fallback:', error);
    const items = filterFallbackFleet(query);
    res.json({ items, total: items.length });
  }
});

// Public Aircraft / Boat Details + Reviews
app.get('/api/fleet/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid listing ID.' });
    return;
  }

  try {
    if (!isDatabaseConfigured()) {
      const found = FALLBACK_FLEET_LISTINGS.find((item) => item.id === id);
      if (!found) {
        res.status(404).json({ error: 'Aircraft or boat listing not found.' });
        return;
      }
      res.json({ listing: found, reviews: [] });
      return;
    }

    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(fleetListings)
      .where(eq(fleetListings.id, id))
      .limit(1);
    if (rows.length === 0) {
      res.status(404).json({ error: 'Aircraft or boat listing not found.' });
      return;
    }

    const reviews = await db
      .select()
      .from(fleetReviews)
      .where(eq(fleetReviews.listingId, id))
      .orderBy(desc(fleetReviews.createdAt));

    res.json({ listing: rows[0], reviews });
  } catch (error) {
    console.warn('Database unavailable for /api/fleet/:id, serving catalog fallback:', error);
    const found = FALLBACK_FLEET_LISTINGS.find((item) => item.id === id);
    if (!found) {
      res.status(404).json({ error: 'Aircraft or boat listing not found.' });
      return;
    }
    res.json({ listing: found, reviews: [] });
  }
});

// Submit Fleet Review (Authenticated)
app.post('/api/fleet/:id/reviews', requireAuth, async (req: AuthRequest, res) => {
  try {
    const listingId = Number(req.params.id);
    const { rating, title, comment } = req.body as {
      rating?: number;
      title?: string;
      comment?: string;
    };

    if (!Number.isInteger(listingId) || listingId <= 0) {
      res.status(400).json({ error: 'Invalid listing ID.' });
      return;
    }
    if (!rating || rating < 1 || rating > 5 || !title?.trim() || !comment?.trim()) {
      res.status(400).json({ error: 'Rating (1-5), title, and comment are required.' });
      return;
    }

    const existing = await db
      .select()
      .from(fleetListings)
      .where(eq(fleetListings.id, listingId))
      .limit(1);
    if (existing.length === 0) {
      res.status(404).json({ error: 'Listing not found.' });
      return;
    }

    const authorName = req.dbUser!.fullName || req.dbUser!.email.split('@')[0];
    const [review] = await db
      .insert(fleetReviews)
      .values({
        listingId,
        userId: req.dbUser!.id,
        authorName,
        rating: Number(rating),
        title: title.trim().slice(0, 120),
        comment: comment.trim().slice(0, 1000),
        verifiedPurchase: true,
      })
      .returning();

    const current = existing[0];
    const nextCount = current.reviewCount + 1;
    const prevScore = Number(current.rating) * current.reviewCount;
    const nextAvg = ((prevScore + Number(rating)) / nextCount).toFixed(1);

    await db
      .update(fleetListings)
      .set({ rating: nextAvg, reviewCount: nextCount })
      .where(eq(fleetListings.id, listingId));

    res.status(201).json({ review });
  } catch (error) {
    console.error('Failed to post review:', error);
    res.status(500).json({ error: 'Unable to publish review.' });
  }
});

// Public Visa Services Catalog
app.get('/api/visas/services', async (req, res) => {
  const query = req.query as Record<string, string>;
  const authorityNotice =
    'TRAVELTECH MARKET provides document preparation and administrative visa assistance. All visa approvals, durations, and rejections are decided exclusively by the relevant sovereign government authorities and embassies.';
  try {
    if (!isDatabaseConfigured()) {
      res.json({ items: filterFallbackVisas(query), authorityNotice });
      return;
    }
    await ensureDatabaseSeeded();
    const { country = '', visaType = '', region = '' } = query;

    const conditions = [eq(visaServices.active, true)];
    if (country.trim()) {
      conditions.push(ilike(visaServices.countryName, `%${country.trim()}%`));
    }
    if (visaType && visaType !== 'All') {
      conditions.push(eq(visaServices.visaType, visaType));
    }
    if (region && region !== 'All') {
      conditions.push(eq(visaServices.region, region));
    }

    const items = await db
      .select()
      .from(visaServices)
      .where(and(...conditions))
      .orderBy(asc(visaServices.countryName));

    res.json({ items, authorityNotice });
  } catch (error) {
    console.warn('Database unavailable for /api/visas/services, serving catalog fallback:', error);
    res.json({ items: filterFallbackVisas(query), authorityNotice });
  }
});

// Public Flight Search
app.get('/api/flights/search', async (req, res) => {
  try {
    const {
      origin = 'Paris',
      destination = 'Dubai',
      departureDate = '2026-12-20',
      returnDate = '',
      passengers = '1',
      cabinClass = 'Economy',
    } = req.query as Record<string, string>;

    const result = searchDemoFlights({
      origin,
      destination,
      departureDate,
      returnDate,
      passengers: Math.max(1, Math.min(9, Number(passengers) || 1)),
      cabinClass,
    });

    res.json(result);
  } catch (error) {
    console.error('Flight search failed:', error);
    res.status(500).json({ error: 'Unable to complete flight search.' });
  }
});

// Newsletter Subscribe
app.post('/api/newsletter', async (req, res) => {
  try {
    const { email, language = 'en' } = req.body as { email?: string; language?: string };
    const normalized = email?.trim().toLowerCase() || '';
    if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    if (isDatabaseConfigured()) {
      try {
        await db
          .insert(newsletterSubscribers)
          .values({ email: normalized, language })
          .onConflictDoNothing({ target: newsletterSubscribers.email });
      } catch (dbErr) {
        console.warn('Newsletter DB write skipped:', dbErr);
      }
    }

    res.status(201).json({ subscribed: true, email: normalized });
  } catch (error) {
    console.error('Newsletter subscription failed:', error);
    res.status(500).json({ error: 'Unable to subscribe at this time.' });
  }
});

// Discount Code Validation
app.post('/api/discounts/validate', async (req, res) => {
  try {
    const { code, subtotal = 0 } = req.body as { code?: string; subtotal?: number };
    const normalized = code?.trim().toUpperCase() || '';
    if (!normalized) {
      res.status(400).json({ error: 'Enter a discount code.' });
      return;
    }

    let discount: (typeof SEED_DISCOUNTS)[number] | undefined;
    if (isDatabaseConfigured()) {
      try {
        await ensureDatabaseSeeded();
        const rows = await db
          .select()
          .from(discountCodes)
          .where(and(eq(discountCodes.code, normalized), eq(discountCodes.active, true)))
          .limit(1);
        discount = rows[0];
      } catch (dbErr) {
        console.warn('Discount DB lookup failed, checking fallback codes:', dbErr);
        discount = SEED_DISCOUNTS.find((d) => d.code === normalized && d.active);
      }
    } else {
      discount = SEED_DISCOUNTS.find((d) => d.code === normalized && d.active);
    }

    if (!discount) {
      res.status(404).json({ error: 'Invalid or inactive discount code.' });
      return;
    }

    if (discount.usedCount >= discount.maxUses) {
      res.status(400).json({ error: 'This discount code has reached its redemption limit.' });
      return;
    }
    if (subtotal < discount.minOrderAmount) {
      res.status(400).json({
        error: `Minimum order of $${discount.minOrderAmount.toLocaleString()} required for code ${discount.code}.`,
      });
      return;
    }

    res.json({
      code: discount.code,
      discountPercent: discount.discountPercent,
      description: discount.description,
    });
  } catch (error) {
    console.error('Discount validation failed:', error);
    res.status(500).json({ error: 'Unable to validate discount code.' });
  }
});

// Authenticated User Profile & Dashboard
app.get('/api/account/me', requireAuth, async (req: AuthRequest, res) => {
  res.json({
    user: req.dbUser,
    stripeConfigured: isStripeConfigured(),
  });
});

app.patch('/api/account/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { fullName, phone, country, passportNumber, preferredLang } = req.body as Record<
      string,
      string
    >;

    const [updated] = await db
      .update(users)
      .set({
        ...(fullName !== undefined ? { fullName: fullName.trim().slice(0, 120) } : {}),
        ...(phone !== undefined ? { phone: phone.trim().slice(0, 40) } : {}),
        ...(country !== undefined ? { country: country.trim().slice(0, 80) } : {}),
        ...(passportNumber !== undefined
          ? { passportNumber: passportNumber.trim().slice(0, 40) }
          : {}),
        ...(preferredLang && ['en', 'fr', 'ar'].includes(preferredLang)
          ? { preferredLang }
          : {}),
      })
      .where(eq(users.id, req.dbUser!.id))
      .returning();

    res.json({ user: updated });
  } catch (error) {
    console.error('Profile update failed:', error);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

app.get('/api/account/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.dbUser!.id;
    const [myOrders, myVisas, myFlights, myWishlist, myTransactions] = await Promise.all([
      db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt)),
      db
        .select()
        .from(visaApplications)
        .where(eq(visaApplications.userId, userId))
        .orderBy(desc(visaApplications.createdAt)),
      db
        .select()
        .from(flightBookings)
        .where(eq(flightBookings.userId, userId))
        .orderBy(desc(flightBookings.createdAt)),
      db
        .select({
          wishlistId: fleetWishlistItems.id,
          listing: fleetListings,
        })
        .from(fleetWishlistItems)
        .innerJoin(fleetListings, eq(fleetWishlistItems.listingId, fleetListings.id))
        .where(eq(fleetWishlistItems.userId, userId)),
      db
        .select()
        .from(transactions)
        .where(eq(transactions.userId, userId))
        .orderBy(desc(transactions.createdAt)),
    ]);

    res.json({
      orders: myOrders,
      visaApplications: myVisas,
      flightBookings: myFlights,
      wishlist: myWishlist.map((w) => w.listing),
      transactions: myTransactions,
      stripeConfigured: isStripeConfigured(),
    });
  } catch (error) {
    console.error('Dashboard fetch failed:', error);
    res.status(500).json({ error: 'Unable to load account records.' });
  }
});

// Wishlist Toggle
app.post('/api/wishlist/toggle', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { listingId } = req.body as { listingId?: number };
    if (!Number.isInteger(listingId) || !listingId) {
      res.status(400).json({ error: 'Valid listingId required.' });
      return;
    }

    const existing = await db
      .select()
      .from(fleetWishlistItems)
      .where(
        and(
          eq(fleetWishlistItems.userId, req.dbUser!.id),
          eq(fleetWishlistItems.listingId, listingId),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      await db.delete(fleetWishlistItems).where(eq(fleetWishlistItems.id, existing[0].id));
      res.json({ saved: false });
      return;
    }

    await db.insert(fleetWishlistItems).values({
      userId: req.dbUser!.id,
      listingId,
    });
    res.json({ saved: true });
  } catch (error) {
    console.error('Wishlist toggle failed:', error);
    res.status(500).json({ error: 'Unable to update wishlist.' });
  }
});

// Submit Visa Application
app.post('/api/visas/applications', requireAuth, async (req: AuthRequest, res) => {
  try {
    const {
      serviceId,
      applicantName,
      applicantEmail,
      passportNumber,
      nationality,
      travelDate,
      purposeNotes = '',
      documents = [],
    } = req.body as {
      serviceId?: number;
      applicantName?: string;
      applicantEmail?: string;
      passportNumber?: string;
      nationality?: string;
      travelDate?: string;
      purposeNotes?: string;
      documents?: { name: string; mimeType: string; sizeBytes: number }[];
    };

    if (
      !serviceId ||
      !applicantName?.trim() ||
      !applicantEmail?.trim() ||
      !passportNumber?.trim() ||
      !nationality?.trim() ||
      !travelDate?.trim()
    ) {
      res.status(400).json({ error: 'All applicant and travel fields are required.' });
      return;
    }

    const serviceRows = await db
      .select()
      .from(visaServices)
      .where(eq(visaServices.id, Number(serviceId)))
      .limit(1);
    if (serviceRows.length === 0) {
      res.status(404).json({ error: 'Selected visa service was not found.' });
      return;
    }
    const service = serviceRows[0];

    const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
    const sanitizedDocs = (Array.isArray(documents) ? documents : [])
      .slice(0, 6)
      .filter((d) => d && typeof d.name === 'string' && d.sizeBytes <= 5 * 1024 * 1024)
      .map((d) => ({
        name: d.name.replace(/[^\w.\- ()]/g, '_').slice(0, 120),
        mimeType: allowedTypes.has(d.mimeType) ? d.mimeType : 'application/octet-stream',
        sizeBytes: Number(d.sizeBytes) || 0,
        uploadedAt: new Date().toISOString(),
      }));

    const referenceCode = generateCode('TTM-VISA');
    const [application] = await db
      .insert(visaApplications)
      .values({
        referenceCode,
        userId: req.dbUser!.id,
        serviceId: service.id,
        countryName: service.countryName,
        visaType: service.visaType,
        applicantName: applicantName.trim().slice(0, 120),
        applicantEmail: applicantEmail.trim().slice(0, 120),
        passportNumber: passportNumber.trim().toUpperCase().slice(0, 40),
        nationality: nationality.trim().slice(0, 80),
        travelDate: travelDate.trim().slice(0, 30),
        purposeNotes: purposeNotes.trim().slice(0, 500),
        documents: sanitizedDocs,
        status: 'Pending',
        serviceFee: service.serviceFee,
        paymentStatus: 'Pending Payment',
      })
      .returning();

    await db.insert(transactions).values({
      transactionRef: generateCode('TXN'),
      userId: req.dbUser!.id,
      entityType: 'visa',
      entityId: application.id,
      entityRef: application.referenceCode,
      amount: service.serviceFee,
      provider: 'bank_invoice',
      status: 'awaiting_provider',
    });

    res.status(201).json({ application });
  } catch (error) {
    console.error('Visa application failed:', error);
    res.status(500).json({ error: 'Unable to submit visa application.' });
  }
});

// Track Visa Application by Reference Code (Owner or Admin)
app.get('/api/visas/track/:ref', requireAuth, async (req: AuthRequest, res) => {
  try {
    const ref = String(req.params.ref || '').trim().toUpperCase();
    const rows = await db
      .select()
      .from(visaApplications)
      .where(eq(visaApplications.referenceCode, ref))
      .limit(1);

    if (rows.length === 0) {
      res.status(404).json({ error: 'Visa application reference not found.' });
      return;
    }

    const record = rows[0];
    if (record.userId !== req.dbUser!.id && req.dbUser!.role !== 'admin') {
      res.status(403).json({ error: 'You do not have permission to view this application.' });
      return;
    }

    res.json({ application: record });
  } catch (error) {
    console.error('Visa tracking failed:', error);
    res.status(500).json({ error: 'Unable to track visa application.' });
  }
});

// Submit Flight Booking Request (Supports Signed-In Accounts & Direct Traveler Checkout)
app.post('/api/flights/bookings', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const {
      flightNumber,
      airlineName,
      airlineCode,
      originCity,
      originCode,
      destinationCity,
      destinationCode,
      departureDate,
      returnDate = '',
      departureTime,
      arrivalTime,
      duration,
      stops = 0,
      cabinClass,
      pricePerPassenger,
      contactEmail = '',
      passengers,
    } = req.body as {
      flightNumber?: string;
      airlineName?: string;
      airlineCode?: string;
      originCity?: string;
      originCode?: string;
      destinationCity?: string;
      destinationCode?: string;
      departureDate?: string;
      returnDate?: string;
      departureTime?: string;
      arrivalTime?: string;
      duration?: string;
      stops?: number;
      cabinClass?: string;
      pricePerPassenger?: number;
      contactEmail?: string;
      passengers?: {
        fullName: string;
        passportNumber: string;
        nationality: string;
        dateOfBirth: string;
      }[];
    };

    if (
      !flightNumber ||
      !airlineName ||
      !originCity ||
      !destinationCity ||
      !departureDate ||
      !Array.isArray(passengers) ||
      passengers.length === 0
    ) {
      res.status(400).json({ error: 'Flight details and passenger manifest are required.' });
      return;
    }

    const validPassengers = passengers.slice(0, 9).map((p) => ({
      fullName: String(p.fullName || '').trim().slice(0, 120),
      passportNumber: String(p.passportNumber || '').trim().toUpperCase().slice(0, 40),
      nationality: String(p.nationality || '').trim().slice(0, 80) || 'International',
      dateOfBirth: String(p.dateOfBirth || '').trim().slice(0, 20) || '1990-01-01',
    }));

    if (validPassengers.some((p) => !p.fullName || !p.passportNumber)) {
      res.status(400).json({ error: 'Every passenger requires full name and passport number.' });
      return;
    }

    const searchCheck = searchDemoFlights({
      origin: originCity,
      destination: destinationCity,
      departureDate,
      returnDate,
      cabinClass: cabinClass || 'Economy',
    });
    const matchedOffer = searchCheck.offers.find((o) => o.flightNumber === flightNumber);
    const unitFare = matchedOffer
      ? matchedOffer.pricePerPassenger
      : Math.max(240, Math.round(Number(pricePerPassenger) || 550));
    const totalPrice = unitFare * validPassengers.length;
    const isLive = Boolean(process.env.FLIGHT_API_KEY);

    const bookingRef = generateCode('TTM-FLT');
    const statusLabel = isLive
      ? 'Reservation Created — Pending Payment'
      : 'Demo Reservation — Pending Authorized Ticketing';

    if (isDatabaseConfigured()) {
      try {
        let userId = req.dbUser?.id;
        if (!userId) {
          const normalizedGuestEmail =
            contactEmail.trim().toLowerCase() || 'guest-bookings@traveltechmarket.local';
          const guestUser = await getOrCreateUser(
            `guest:${normalizedGuestEmail}`,
            normalizedGuestEmail,
            validPassengers[0].fullName,
          );
          userId = guestUser.id;
        }

        const [booking] = await db
          .insert(flightBookings)
          .values({
            bookingRef,
            userId,
            flightNumber: flightNumber.slice(0, 20),
            airlineName: airlineName.slice(0, 80),
            airlineCode: (airlineCode || flightNumber.slice(0, 2)).slice(0, 8),
            originCity: originCity.slice(0, 80),
            originCode: (originCode || 'ORG').slice(0, 8),
            destinationCity: destinationCity.slice(0, 80),
            destinationCode: (destinationCode || 'DST').slice(0, 8),
            departureDate: departureDate.slice(0, 30),
            returnDate: returnDate.slice(0, 30),
            departureTime: (departureTime || '09:00').slice(0, 20),
            arrivalTime: (arrivalTime || '16:30').slice(0, 20),
            duration: (duration || '7h 30m').slice(0, 30),
            stops: Number(stops) || 0,
            cabinClass: cabinClass || 'Economy',
            passengersCount: validPassengers.length,
            passengers: validPassengers,
            totalPrice,
            isDemoQuote: !isLive,
            status: statusLabel,
            paymentStatus: 'Pending Payment',
          })
          .returning();

        await db.insert(transactions).values({
          transactionRef: generateCode('TXN'),
          userId,
          entityType: 'flight',
          entityId: booking.id,
          entityRef: booking.bookingRef,
          amount: totalPrice,
          provider: 'bank_invoice',
          status: 'awaiting_provider',
        });

        res.status(201).json({ booking });
        return;
      } catch (dbErr) {
        console.warn('Database unavailable during flight booking, returning stateless booking:', dbErr);
      }
    }

    res.status(201).json({
      booking: {
        id: Date.now(),
        bookingRef,
        flightNumber: flightNumber.slice(0, 20),
        airlineName: airlineName.slice(0, 80),
        airlineCode: (airlineCode || flightNumber.slice(0, 2)).slice(0, 8),
        originCity: originCity.slice(0, 80),
        originCode: (originCode || 'ORG').slice(0, 8),
        destinationCity: destinationCity.slice(0, 80),
        destinationCode: (destinationCode || 'DST').slice(0, 8),
        departureDate: departureDate.slice(0, 30),
        returnDate: returnDate.slice(0, 30),
        departureTime: (departureTime || '09:00').slice(0, 20),
        arrivalTime: (arrivalTime || '16:30').slice(0, 20),
        duration: (duration || '7h 30m').slice(0, 30),
        stops: Number(stops) || 0,
        cabinClass: cabinClass || 'Economy',
        passengersCount: validPassengers.length,
        passengers: validPassengers,
        totalPrice,
        isDemoQuote: !isLive,
        status: statusLabel,
        paymentStatus: 'Pending Payment',
        createdAt: new Date().toISOString(),
      },
      persistedLocally: true,
    });
  } catch (error) {
    console.error('Flight booking creation failed:', error);
    res.status(500).json({ error: 'Unable to submit flight reservation.' });
  }
});

// Create Aircraft / Boat Acquisition Order
app.post('/api/orders', requireAuth, async (req: AuthRequest, res) => {
  try {
    const {
      items,
      customerName,
      customerEmail,
      shippingAddress,
      city,
      country,
      postalCode,
      discountCode = '',
      paymentMethod = 'bank_invoice',
    } = req.body as {
      items?: { listingId: number; quantity: number }[];
      customerName?: string;
      customerEmail?: string;
      shippingAddress?: string;
      city?: string;
      country?: string;
      postalCode?: string;
      discountCode?: string;
      paymentMethod?: 'stripe' | 'cod' | 'bank_invoice';
    };

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      !customerName?.trim() ||
      !customerEmail?.trim() ||
      !shippingAddress?.trim() ||
      !city?.trim() ||
      !country?.trim() ||
      !postalCode?.trim()
    ) {
      res.status(400).json({ error: 'Delivery port/airport and buyer details are required.' });
      return;
    }

    if (paymentMethod === 'stripe' && !isStripeConfigured()) {
      res.status(400).json({
        error:
          'Online card checkout via Stripe is not configured yet (missing STRIPE_SECRET_KEY). Please select Escrow / Wire Transfer or On-Delivery Inspection.',
      });
      return;
    }

    const resolvedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const qty = Math.max(1, Math.min(5, Math.floor(Number(item.quantity) || 1)));
      const rows = await db
        .select()
        .from(fleetListings)
        .where(eq(fleetListings.id, Number(item.listingId)))
        .limit(1);
      if (rows.length === 0) {
        res.status(404).json({ error: `Asset #${item.listingId} not found.` });
        return;
      }
      const asset = rows[0];
      if (asset.stock < qty) {
        res.status(400).json({
          error: `Insufficient availability for ${asset.name} (${asset.stock} available).`,
        });
        return;
      }
      subtotal += asset.price * qty;
      resolvedItems.push({
        listingId: asset.id,
        name: asset.name,
        manufacturer: asset.manufacturer,
        price: asset.price,
        quantity: qty,
        imageUrl: asset.imageUrl,
      });
    }

    let discountAmount = 0;
    let appliedCode = '';
    if (discountCode.trim()) {
      const codeNorm = discountCode.trim().toUpperCase();
      const discountRows = await db
        .select()
        .from(discountCodes)
        .where(and(eq(discountCodes.code, codeNorm), eq(discountCodes.active, true)))
        .limit(1);
      if (discountRows.length > 0) {
        const dc = discountRows[0];
        if (dc.usedCount < dc.maxUses && subtotal >= dc.minOrderAmount) {
          discountAmount = Math.round((subtotal * dc.discountPercent) / 100);
          appliedCode = dc.code;
          await db
            .update(discountCodes)
            .set({ usedCount: dc.usedCount + 1 })
            .where(eq(discountCodes.id, dc.id));
        }
      }
    }

    const shippingFee = 0; // Delivery ferry/freight arranged via broker desk
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);
    const orderNumber = generateCode('TTM-FLT-ORD');

    const initialPaymentStatus =
      paymentMethod === 'cod'
        ? 'Settlement Upon Handover Inspection'
        : paymentMethod === 'bank_invoice'
          ? 'Awaiting Escrow / Wire Transfer'
          : 'Awaiting Stripe Checkout';

    const initialOrderStatus =
      paymentMethod === 'cod'
        ? 'Confirmed — Pre-Delivery Inspection Scheduled'
        : 'Pending Escrow / Payment Verification';

    for (const line of resolvedItems) {
      await db
        .update(fleetListings)
        .set({ stock: sql`${fleetListings.stock} - ${line.quantity}` })
        .where(eq(fleetListings.id, line.listingId));
    }

    const [order] = await db
      .insert(orders)
      .values({
        orderNumber,
        userId: req.dbUser!.id,
        customerName: customerName.trim().slice(0, 120),
        customerEmail: customerEmail.trim().slice(0, 120),
        shippingAddress: shippingAddress.trim().slice(0, 240),
        city: city.trim().slice(0, 80),
        country: country.trim().slice(0, 80),
        postalCode: postalCode.trim().slice(0, 30),
        discountCode: appliedCode,
        discountAmount,
        subtotal,
        shippingFee,
        totalAmount,
        paymentMethod,
        paymentStatus: initialPaymentStatus,
        orderStatus: initialOrderStatus,
        items: resolvedItems,
      })
      .returning();

    const txnRef = generateCode('TXN');
    let checkoutUrl: string | null = null;
    let providerSessionId = '';

    if (paymentMethod === 'stripe') {
      const stripe = getStripeClient();
      if (stripe) {
        const baseUrl = getBaseUrl(req);
        const session = await stripe.checkout.sessions.create({
          mode: 'payment',
          customer_email: customerEmail.trim(),
          line_items: resolvedItems.map((item) => ({
            quantity: item.quantity,
            price_data: {
              currency: 'usd',
              unit_amount: item.price * 100,
              product_data: {
                name: `${item.manufacturer} ${item.name}`,
              },
            },
          })),
          metadata: {
            entityType: 'order',
            entityId: String(order.id),
            orderNumber: order.orderNumber,
          },
          success_url: `${baseUrl}/?stripe_session_id={CHECKOUT_SESSION_ID}&entity=order&ref=${order.orderNumber}`,
          cancel_url: `${baseUrl}/?payment_cancelled=true&ref=${order.orderNumber}`,
        });
        checkoutUrl = session.url;
        providerSessionId = session.id;
      }
    }

    await db.insert(transactions).values({
      transactionRef: txnRef,
      userId: req.dbUser!.id,
      entityType: 'order',
      entityId: order.id,
      entityRef: order.orderNumber,
      amount: totalAmount,
      provider: paymentMethod,
      providerSessionId,
      status: paymentMethod === 'cod' ? 'pending_cod' : 'awaiting_provider',
    });

    res.status(201).json({ order, checkoutUrl });
  } catch (error) {
    console.error('Order creation failed:', error);
    res.status(500).json({ error: 'Unable to create acquisition order.' });
  }
});

// Create Stripe Session for existing unpaid entity
app.post('/api/payments/stripe-session', requireAuth, async (req: AuthRequest, res) => {
  try {
    const stripe = getStripeClient();
    if (!stripe) {
      res.status(400).json({
        error:
          'Stripe checkout is unavailable because STRIPE_SECRET_KEY is not configured on the server.',
      });
      return;
    }

    const { entityType, entityId } = req.body as {
      entityType?: 'order' | 'visa' | 'flight';
      entityId?: number;
    };
    const id = Number(entityId);
    if (!entityType || !Number.isInteger(id)) {
      res.status(400).json({ error: 'Valid entityType and entityId required.' });
      return;
    }

    let amount = 0;
    let label = '';
    let ref = '';

    if (entityType === 'order') {
      const rows = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
      if (rows.length === 0 || rows[0].userId !== req.dbUser!.id) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      amount = rows[0].totalAmount;
      ref = rows[0].orderNumber;
      label = `TRAVELTECH MARKET Acquisition ${ref}`;
    } else if (entityType === 'visa') {
      const rows = await db
        .select()
        .from(visaApplications)
        .where(eq(visaApplications.id, id))
        .limit(1);
      if (rows.length === 0 || rows[0].userId !== req.dbUser!.id) {
        res.status(404).json({ error: 'Visa application not found.' });
        return;
      }
      amount = rows[0].serviceFee;
      ref = rows[0].referenceCode;
      label = `Visa Assistance Service (${rows[0].countryName}) — ${ref}`;
    } else if (entityType === 'flight') {
      const rows = await db
        .select()
        .from(flightBookings)
        .where(eq(flightBookings.id, id))
        .limit(1);
      if (rows.length === 0 || rows[0].userId !== req.dbUser!.id) {
        res.status(404).json({ error: 'Flight booking not found.' });
        return;
      }
      amount = rows[0].totalPrice;
      ref = rows[0].bookingRef;
      label = `Flight Reservation ${rows[0].flightNumber} — ${ref}`;
    }

    const baseUrl = getBaseUrl(req);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: req.dbUser!.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: amount * 100,
            product_data: { name: label },
          },
        },
      ],
      metadata: {
        entityType,
        entityId: String(id),
        entityRef: ref,
        userId: String(req.dbUser!.id),
      },
      success_url: `${baseUrl}/?stripe_session_id={CHECKOUT_SESSION_ID}&entity=${entityType}&ref=${ref}`,
      cancel_url: `${baseUrl}/?payment_cancelled=true&ref=${ref}`,
    });

    await db.insert(transactions).values({
      transactionRef: generateCode('TXN'),
      userId: req.dbUser!.id,
      entityType,
      entityId: id,
      entityRef: ref,
      amount,
      provider: 'stripe',
      providerSessionId: session.id,
      status: 'awaiting_provider',
    });

    res.json({ checkoutUrl: session.url });
  } catch (error) {
    console.error('Stripe session creation failed:', error);
    res.status(500).json({ error: 'Unable to initialize Stripe checkout.' });
  }
});

// Verify Stripe Checkout Session
app.post('/api/payments/verify-stripe-session', requireAuth, async (req: AuthRequest, res) => {
  try {
    const stripe = getStripeClient();
    if (!stripe) {
      res.status(400).json({ error: 'Stripe is not configured on the server.' });
      return;
    }

    const { sessionId } = req.body as { sessionId?: string };
    if (!sessionId) {
      res.status(400).json({ error: 'Missing sessionId.' });
      return;
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      res.json({ verified: false, status: session.payment_status });
      return;
    }

    const entityType = session.metadata?.entityType;
    const entityId = Number(session.metadata?.entityId);

    if (entityType === 'order' && entityId) {
      await db
        .update(orders)
        .set({
          paymentStatus: 'Paid (Stripe Verified)',
          orderStatus: 'Confirmed — Preparing Handover',
          updatedAt: new Date(),
        })
        .where(and(eq(orders.id, entityId), eq(orders.userId, req.dbUser!.id)));
    } else if (entityType === 'visa' && entityId) {
      await db
        .update(visaApplications)
        .set({
          paymentStatus: 'Paid (Stripe Verified)',
          updatedAt: new Date(),
        })
        .where(and(eq(visaApplications.id, entityId), eq(visaApplications.userId, req.dbUser!.id)));
    } else if (entityType === 'flight' && entityId) {
      await db
        .update(flightBookings)
        .set({
          paymentStatus: 'Paid (Stripe Verified)',
        })
        .where(and(eq(flightBookings.id, entityId), eq(flightBookings.userId, req.dbUser!.id)));
    }

    await db
      .update(transactions)
      .set({ status: 'confirmed' })
      .where(eq(transactions.providerSessionId, session.id));

    res.json({ verified: true, ref: session.metadata?.entityRef || session.metadata?.orderNumber });
  } catch (error) {
    console.error('Stripe verification failed:', error);
    res.status(500).json({ error: 'Unable to verify Stripe payment session.' });
  }
});

// ========================
// ADMIN DASHBOARD ROUTES
// ========================
app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await ensureDatabaseSeeded();
    const [allFleet, allOrders, allVisas, allFlights, allUsers, allDiscounts, allTxns] =
      await Promise.all([
        db.select().from(fleetListings).orderBy(desc(fleetListings.id)),
        db.select().from(orders).orderBy(desc(orders.createdAt)),
        db.select().from(visaApplications).orderBy(desc(visaApplications.createdAt)),
        db.select().from(flightBookings).orderBy(desc(flightBookings.createdAt)),
        db.select().from(users).orderBy(desc(users.createdAt)),
        db.select().from(discountCodes).orderBy(desc(discountCodes.id)),
        db.select().from(transactions).orderBy(desc(transactions.createdAt)),
      ]);

    const totalFleetSales = allOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalVisaFees = allVisas.reduce((sum, v) => sum + v.serviceFee, 0);
    const totalFlightValue = allFlights.reduce((sum, f) => sum + f.totalPrice, 0);
    const aircraftCount = allFleet.filter((f) => f.domain === 'Aircraft').length;
    const boatCount = allFleet.filter((f) => f.domain === 'Boats').length;

    res.json({
      stats: {
        totalRevenue: totalFleetSales + totalVisaFees,
        totalFleetSales,
        totalVisaFees,
        totalFlightValue,
        fleetCount: allFleet.length,
        aircraftCount,
        boatCount,
        orderCount: allOrders.length,
        visaCount: allVisas.length,
        flightCount: allFlights.length,
        userCount: allUsers.length,
      },
      fleet: allFleet,
      orders: allOrders,
      visaApplications: allVisas,
      flightBookings: allFlights,
      users: allUsers,
      discountCodes: allDiscounts,
      transactions: allTxns,
    });
  } catch (error) {
    console.error('Admin overview failed:', error);
    res.status(500).json({ error: 'Unable to load admin metrics.' });
  }
});

// Admin Fleet CRUD (Aircraft & Boats)
app.post('/api/admin/fleet', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const manufacturer = String(body.manufacturer || '').trim();
    const domain = body.domain === 'Boats' ? 'Boats' : 'Aircraft';
    const category = String(body.category || '').trim();
    const price = Number(body.price);
    const originalPrice = Number(body.originalPrice || price);
    const discountPercent =
      originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

    if (!name || !manufacturer || !category || !Number.isFinite(price) || price <= 0) {
      res
        .status(400)
        .json({ error: 'Model name, manufacturer, category, and positive price are required.' });
      return;
    }

    const slug = `${manufacturer}-${name}-${Date.now()}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const defaultImg =
      domain === 'Boats'
        ? category === 'Catamarans'
          ? '/src/assets/images/boat_sailing_catamaran_1796397884462.jpg'
          : '/src/assets/images/boat_motor_yacht_1796397883385.jpg'
        : category === 'Private Jets'
          ? '/src/assets/images/aircraft_private_jet_1796397882596.jpg'
          : '/src/assets/images/aircraft_commercial_plane_1796397882924.jpg';

    const [created] = await db
      .insert(fleetListings)
      .values({
        slug,
        name,
        manufacturer,
        domain,
        category,
        price: Math.round(price),
        originalPrice: Math.round(originalPrice),
        discountPercent,
        engines: String(body.engines || 'Twin Turbine / Marine Propulsion'),
        rangeNm: String(body.rangeNm || '2,500 nm'),
        capacity: String(body.capacity || '10 Passengers'),
        speed: String(body.speed || '450 kt / 25 kn'),
        lengthOrWingspan: String(body.lengthOrWingspan || '24m'),
        yearBuilt: Number(body.yearBuilt || 2025),
        description: String(body.description || 'Logbook-verified international vessel or aircraft.'),
        imageUrl: String(body.imageUrl || defaultImg),
        stock: Math.max(0, Number(body.stock ?? 1)),
        featured: Boolean(body.featured),
      })
      .returning();

    res.status(201).json({ listing: created });
  } catch (error) {
    console.error('Create fleet listing failed:', error);
    res.status(500).json({ error: 'Unable to create aircraft/boat listing.' });
  }
});

app.patch('/api/admin/fleet/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body as Record<string, unknown>;
    const price = body.price !== undefined ? Number(body.price) : undefined;
    const originalPrice = body.originalPrice !== undefined ? Number(body.originalPrice) : undefined;

    const updates: Partial<typeof fleetListings.$inferInsert> = {};
    if (body.name !== undefined) updates.name = String(body.name).trim();
    if (body.manufacturer !== undefined) updates.manufacturer = String(body.manufacturer).trim();
    if (body.domain === 'Aircraft' || body.domain === 'Boats') updates.domain = body.domain;
    if (body.category !== undefined) updates.category = String(body.category).trim();
    if (price !== undefined && Number.isFinite(price)) updates.price = Math.round(price);
    if (originalPrice !== undefined && Number.isFinite(originalPrice)) {
      updates.originalPrice = Math.round(originalPrice);
    }
    if (
      updates.price !== undefined &&
      updates.originalPrice !== undefined &&
      updates.originalPrice > updates.price
    ) {
      updates.discountPercent = Math.round(
        ((updates.originalPrice - updates.price) / updates.originalPrice) * 100,
      );
    }
    if (body.stock !== undefined) updates.stock = Math.max(0, Number(body.stock));
    if (body.engines !== undefined) updates.engines = String(body.engines);
    if (body.rangeNm !== undefined) updates.rangeNm = String(body.rangeNm);
    if (body.capacity !== undefined) updates.capacity = String(body.capacity);
    if (body.speed !== undefined) updates.speed = String(body.speed);
    if (body.lengthOrWingspan !== undefined) updates.lengthOrWingspan = String(body.lengthOrWingspan);
    if (body.yearBuilt !== undefined) updates.yearBuilt = Number(body.yearBuilt);
    if (body.description !== undefined) updates.description = String(body.description);
    if (body.featured !== undefined) updates.featured = Boolean(body.featured);

    const [updated] = await db
      .update(fleetListings)
      .set(updates)
      .where(eq(fleetListings.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Listing not found.' });
      return;
    }

    res.json({ listing: updated });
  } catch (error) {
    console.error('Update fleet listing failed:', error);
    res.status(500).json({ error: 'Unable to update listing.' });
  }
});

app.delete('/api/admin/fleet/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(fleetListings).where(eq(fleetListings.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Delete fleet listing failed:', error);
    res.status(500).json({ error: 'Unable to delete listing.' });
  }
});

// Admin Visa Status Update
app.patch('/api/admin/visas/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const { status, adminNotes, paymentStatus } = req.body as {
      status?: string;
      adminNotes?: string;
      paymentStatus?: string;
    };
    const allowedStatuses = new Set([
      'Pending',
      'Under Review',
      'Approved',
      'Rejected',
      'More Documents Required',
    ]);
    if (status && !allowedStatuses.has(status)) {
      res.status(400).json({ error: 'Invalid visa status.' });
      return;
    }

    const [updated] = await db
      .update(visaApplications)
      .set({
        ...(status ? { status } : {}),
        ...(adminNotes !== undefined ? { adminNotes: adminNotes.slice(0, 500) } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
        updatedAt: new Date(),
      })
      .where(eq(visaApplications.id, id))
      .returning();

    res.json({ application: updated });
  } catch (error) {
    console.error('Admin visa update failed:', error);
    res.status(500).json({ error: 'Unable to update visa application.' });
  }
});

// Admin Flight Booking Update
app.patch('/api/admin/flights/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const { status, paymentStatus } = req.body as { status?: string; paymentStatus?: string };
    const [updated] = await db
      .update(flightBookings)
      .set({
        ...(status ? { status: status.slice(0, 120) } : {}),
        ...(paymentStatus ? { paymentStatus: paymentStatus.slice(0, 60) } : {}),
      })
      .where(eq(flightBookings.id, id))
      .returning();

    res.json({ booking: updated });
  } catch (error) {
    console.error('Admin flight update failed:', error);
    res.status(500).json({ error: 'Unable to update flight booking.' });
  }
});

// Admin Order Update
app.patch('/api/admin/orders/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const { orderStatus, paymentStatus } = req.body as {
      orderStatus?: string;
      paymentStatus?: string;
    };
    const [updated] = await db
      .update(orders)
      .set({
        ...(orderStatus ? { orderStatus: orderStatus.slice(0, 80) } : {}),
        ...(paymentStatus ? { paymentStatus: paymentStatus.slice(0, 80) } : {}),
        updatedAt: new Date(),
      })
      .where(eq(orders.id, id))
      .returning();

    res.json({ order: updated });
  } catch (error) {
    console.error('Admin order update failed:', error);
    res.status(500).json({ error: 'Unable to update order.' });
  }
});

// Admin User Role Update
app.patch('/api/admin/users/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const { role } = req.body as { role?: string };
    if (role !== 'admin' && role !== 'customer') {
      res.status(400).json({ error: 'Role must be admin or customer.' });
      return;
    }
    if (id === req.dbUser!.id && role !== 'admin') {
      res.status(400).json({ error: 'You cannot revoke your own active administrator role.' });
      return;
    }

    const [updated] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, id))
      .returning();

    res.json({ user: updated });
  } catch (error) {
    console.error('Admin user update failed:', error);
    res.status(500).json({ error: 'Unable to update user role.' });
  }
});

// Admin Discount Codes
app.post('/api/admin/discounts', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { code, description, discountPercent, minOrderAmount = 0, maxUses = 100 } = req.body as {
      code?: string;
      description?: string;
      discountPercent?: number;
      minOrderAmount?: number;
      maxUses?: number;
    };
    const normalizedCode = String(code || '').trim().toUpperCase();
    if (!normalizedCode || !description?.trim() || !discountPercent) {
      res.status(400).json({ error: 'Code, description, and discount percent are required.' });
      return;
    }

    const [created] = await db
      .insert(discountCodes)
      .values({
        code: normalizedCode,
        description: description.trim(),
        discountPercent: Math.max(1, Math.min(80, Number(discountPercent))),
        minOrderAmount: Math.max(0, Number(minOrderAmount)),
        maxUses: Math.max(1, Number(maxUses)),
        active: true,
      })
      .returning();

    res.status(201).json({ discount: created });
  } catch (error) {
    console.error('Create discount failed:', error);
    res.status(500).json({ error: 'Unable to create discount code.' });
  }
});

app.patch('/api/admin/discounts/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const { active } = req.body as { active?: boolean };
    const [updated] = await db
      .update(discountCodes)
      .set({ active: Boolean(active) })
      .where(eq(discountCodes.id, id))
      .returning();
    res.json({ discount: updated });
  } catch (error) {
    console.error('Toggle discount failed:', error);
    res.status(500).json({ error: 'Unable to update discount code.' });
  }
});

app.delete('/api/admin/discounts/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(discountCodes).where(eq(discountCodes.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Delete discount failed:', error);
    res.status(500).json({ error: 'Unable to delete discount code.' });
  }
});

// Bootstrap storefront data
app.get('/api/bootstrap', optionalAuth, async (req: AuthRequest, res) => {
  const sendFallback = () => {
    res.json({
      user: req.dbUser || null,
      stripeConfigured: isStripeConfigured(),
      flightApiConfigured: Boolean(process.env.FLIGHT_API_KEY),
      featuredFleet: FALLBACK_FLEET_LISTINGS.filter((item) => item.featured).slice(0, 6),
      featuredVisas: FALLBACK_VISA_SERVICES.slice(0, 8),
    });
  };

  try {
    if (!isDatabaseConfigured()) {
      sendFallback();
      return;
    }
    await ensureDatabaseSeeded();
    const featuredFleet = await db
      .select()
      .from(fleetListings)
      .where(eq(fleetListings.featured, true))
      .orderBy(desc(fleetListings.popularity))
      .limit(6);
    const visaList = await db
      .select()
      .from(visaServices)
      .where(eq(visaServices.active, true))
      .limit(8);

    res.json({
      user: req.dbUser || null,
      stripeConfigured: isStripeConfigured(),
      flightApiConfigured: Boolean(process.env.FLIGHT_API_KEY),
      featuredFleet,
      featuredVisas: visaList,
    });
  } catch (error) {
    console.warn('Database unavailable for /api/bootstrap, serving catalog fallback:', error);
    sendFallback();
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`TRAVELTECH MARKET server listening on http://0.0.0.0:${port}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}
