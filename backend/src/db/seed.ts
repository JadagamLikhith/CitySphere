import 'dotenv/config';
import { asc, eq } from 'drizzle-orm';
import { parseEnv } from '../config/env.js';
import { createDatabase } from './client.js';
import {
  cities,
  costBaselines,
  localities,
  places,
  platformSettings,
  rolePermissions,
  serviceCategories,
} from './schema/index.js';
import {
  SEED_CITIES,
  SEED_COST_BASELINES,
  SEED_LOCALITIES,
  SEED_ROLE_PERMISSIONS,
  SEED_SERVICE_CATEGORIES,
} from './seed-data.js';

async function runSeed(): Promise<void> {
  const env = parseEnv(process.env);
  const database = createDatabase(env.databaseUrl);
  const { db } = database;

  try {
    // 1. Canonical pilot cities (idempotent upsert by slug)
    for (const city of SEED_CITIES) {
      await db
        .insert(cities)
        .values({
          slug: city.slug,
          name: city.name,
          district: city.district,
          districtKey: city.districtKey,
          state: city.state,
          tagline: city.tagline,
          description: city.description,
          tagsLabel: city.tagsLabel,
          interests: [...city.interests],
          status: 'published',
          sortOrder: city.sortOrder,
        })
        .onConflictDoNothing({ target: cities.slug });
    }

    const allCities = await db.select().from(cities);
    const cityIdBySlug = new Map(allCities.map((row) => [row.slug, row.id]));

    // 2. Canonical localities
    for (const loc of SEED_LOCALITIES) {
      const cityId = cityIdBySlug.get(loc.citySlug);
      if (!cityId) {
        continue;
      }
      await db
        .insert(localities)
        .values({
          cityId,
          slug: loc.slug,
          name: loc.name,
          eyebrow: loc.eyebrow,
          summary: loc.summary,
          isFeatured: loc.isFeatured,
        })
        .onConflictDoNothing({ target: [localities.cityId, localities.slug] });
    }

    // 3. Service categories
    for (const cat of SEED_SERVICE_CATEGORIES) {
      await db
        .insert(serviceCategories)
        .values({
          slug: cat.slug,
          label: cat.label,
          eyebrow: cat.eyebrow,
          sortOrder: cat.sortOrder,
        })
        .onConflictDoNothing({ target: serviceCategories.slug });
    }

    // 4. Sample city x category directory listings (32 non-fabricated placeholders)
    for (const city of SEED_CITIES) {
      const cityId = cityIdBySlug.get(city.slug);
      if (!cityId) {
        continue;
      }
      const cityLocs = await db
        .select()
        .from(localities)
        .where(eq(localities.cityId, cityId))
        .orderBy(asc(localities.slug));
      if (cityLocs.length === 0) {
        continue;
      }
      for (const [index, cat] of SEED_SERVICE_CATEGORIES.entries()) {
        const locality = cityLocs[index % cityLocs.length]!;
        await db
          .insert(places)
          .values({
            slug: `${city.slug}-${cat.slug}-sample`,
            cityId,
            localityId: locality.id,
            categorySlug: cat.slug,
            name: `${city.name} ${cat.sampleNoun}`,
            summary: cat.summary,
            description: `${cat.summary} Sample preview only — not a verified real business.`,
            isCanonical: false,
            status: 'draft',
            distanceBand: cat.distanceBand,
            features: [...cat.features],
            metadata: { sampleOnly: true },
          })
          .onConflictDoNothing({ target: places.slug });
      }
    }

    // 5. Phase 4.7 illustrative INR cost baselines
    for (const base of SEED_COST_BASELINES) {
      const cityId = cityIdBySlug.get(base.citySlug);
      if (!cityId) {
        continue;
      }
      await db
        .insert(costBaselines)
        .values({
          cityId,
          profile: base.profile,
          lifestyle: base.lifestyle,
          accommodationType: base.accommodationType,
          accommodationInr: base.accommodationInr,
          foodGroceriesInr: base.foodGroceriesInr,
          transportInr: base.transportInr,
          educationInr: base.educationInr,
          lifestyleLeisureInr: base.lifestyleLeisureInr,
          estimateType: base.estimateType,
          methodology: base.methodology,
        })
        .onConflictDoNothing({
          target: [
            costBaselines.cityId,
            costBaselines.profile,
            costBaselines.lifestyle,
            costBaselines.accommodationType,
          ],
        });
    }

    // 6. Default admin role permissions + singleton platform settings
    for (const role of SEED_ROLE_PERMISSIONS) {
      await db
        .insert(rolePermissions)
        .values({ ...role })
        .onConflictDoNothing({ target: rolePermissions.roleKey });
    }

    await db
      .insert(platformSettings)
      .values({ id: 1 })
      .onConflictDoNothing({ target: platformSettings.id });

    process.stdout.write(
      `Seed complete: ${SEED_CITIES.length} cities, ${SEED_LOCALITIES.length} localities, ${SEED_SERVICE_CATEGORIES.length} categories, ${SEED_COST_BASELINES.length} cost baselines.\n`,
    );
  } finally {
    await database.close();
  }
}

runSeed().catch((err: unknown) => {
  process.stderr.write(`Seed failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
