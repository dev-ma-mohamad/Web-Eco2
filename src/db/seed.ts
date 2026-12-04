import { count, eq } from 'drizzle-orm';
import {
  SEED_DISCOUNTS,
  SEED_FLEET,
  SEED_VISA_SERVICES,
  type SeedFleetInput,
} from '../data/catalog.ts';
import { db, isDatabaseConfigured } from './index.ts';
import {
  discountCodes,
  fleetListings,
  fleetReviews,
  visaServices,
} from './schema.ts';

let seeded = false;

export async function ensureDatabaseSeeded() {
  if (seeded || !isDatabaseConfigured()) return;

  // 1. Upsert Fleet Listings by unique slug so every aircraft/boat gets its unique photo & expanded entries are added cleanly
  const existingFleetRows = await db
    .select({ id: fleetListings.id, slug: fleetListings.slug })
    .from(fleetListings);
  const existingSlugs = new Set(existingFleetRows.map((row) => row.slug));

  const missingFleet: SeedFleetInput[] = [];
  for (const item of SEED_FLEET) {
    if (existingSlugs.has(item.slug)) {
      await db
        .update(fleetListings)
        .set({
          name: item.name,
          manufacturer: item.manufacturer,
          domain: item.domain,
          category: item.category,
          price: item.price,
          originalPrice: item.originalPrice,
          discountPercent: item.discountPercent,
          engines: item.engines,
          rangeNm: item.rangeNm,
          capacity: item.capacity,
          speed: item.speed,
          lengthOrWingspan: item.lengthOrWingspan,
          yearBuilt: item.yearBuilt,
          description: item.description,
          imageUrl: item.imageUrl,
          featured: item.featured,
        })
        .where(eq(fleetListings.slug, item.slug));
    } else {
      missingFleet.push(item);
    }
  }

  if (missingFleet.length > 0) {
    await db.insert(fleetListings).values(missingFleet);
  }

  // Seed initial verified reviews once if table is empty
  const [{ value: reviewTotal }] = await db.select({ value: count() }).from(fleetReviews);
  if (reviewTotal === 0) {
    const firstJet = await db
      .select({ id: fleetListings.id })
      .from(fleetListings)
      .where(eq(fleetListings.slug, 'gulfstream-g650er-executive'))
      .limit(1);
    const firstYacht = await db
      .select({ id: fleetListings.id })
      .from(fleetListings)
      .where(eq(fleetListings.slug, 'azimut-grande-36-metri'))
      .limit(1);

    const sampleReviews = [];
    if (firstJet[0]) {
      sampleReviews.push({
        listingId: firstJet[0].id,
        authorName: 'Captain Henri Delacroix',
        rating: 5,
        title: 'Logbook-verified airframe and seamless pre-buy inspection',
        comment:
          'Borescope, CAMP maintenance logs, and FAA/EASA export airworthiness records were organized prior to our Farnborough handover.',
        verifiedPurchase: true,
      });
    }
    if (firstYacht[0]) {
      sampleReviews.push({
        listingId: firstYacht[0].id,
        authorName: 'Sami Al-Harbi',
        rating: 5,
        title: 'Delivered in Cannes with full survey report',
        comment:
          'Sea trial, hull ultrasonic thickness verification, and flag registration transfer completed ahead of schedule.',
        verifiedPurchase: true,
      });
    }
    if (sampleReviews.length > 0) {
      await db.insert(fleetReviews).values(sampleReviews);
    }
  }

  // 2. Sync Visa Services safely without breaking existing visaApplications foreign keys
  const existingVisas = await db
    .select({
      countryCode: visaServices.countryCode,
      visaType: visaServices.visaType,
    })
    .from(visaServices);
  const existingVisaKeys = new Set(
    existingVisas.map((v) => `${v.countryCode}::${v.visaType}`),
  );

  const missingVisas = SEED_VISA_SERVICES.filter(
    (v) => !existingVisaKeys.has(`${v.countryCode}::${v.visaType}`),
  );
  if (missingVisas.length > 0) {
    await db.insert(visaServices).values(missingVisas);
  }

  await db
    .insert(discountCodes)
    .values(SEED_DISCOUNTS)
    .onConflictDoNothing({ target: discountCodes.code });

  seeded = true;
}
