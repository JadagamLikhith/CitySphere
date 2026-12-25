import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { cities, localities, serviceCategories } from './cities.js';
import { users } from './auth.js';

export const places = pgTable(
  'places',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    cityId: uuid('city_id')
      .notNull()
      .references(() => cities.id, { onDelete: 'cascade' }),
    localityId: uuid('locality_id')
      .notNull()
      .references(() => localities.id, { onDelete: 'restrict' }),
    categorySlug: text('category_slug')
      .notNull()
      .references(() => serviceCategories.slug, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    summary: text('summary').notNull(),
    description: text('description').notNull(),
    isCanonical: boolean('is_canonical').notNull().default(false),
    status: text('status').notNull().default('draft'),
    rating: numeric('rating', { precision: 2, scale: 1 }),
    reviewCount: integer('review_count'),
    lat: doublePrecision('lat'),
    lng: doublePrecision('lng'),
    distanceBand: text('distance_band').notNull().default('any'),
    features: text('features').array().notNull().default([]),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    lastVerifiedAt: timestamp('last_verified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('places_city_category_status_idx').on(table.cityId, table.categorySlug, table.status),
    index('places_locality_idx').on(table.localityId),
    check('places_rating_range', sql`${table.rating} IS NULL OR (${table.rating} BETWEEN 1 AND 5)`),
  ],
);

export const placeReviews = pgTable(
  'place_reviews',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    placeId: uuid('place_id')
      .notNull()
      .references(() => places.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    authorName: text('author_name').notNull(),
    rating: integer('rating').notNull(),
    comment: text('comment').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('place_reviews_place_created_idx').on(table.placeId, table.createdAt),
    check('place_reviews_rating_range', sql`${table.rating} BETWEEN 1 AND 5`),
  ],
);
