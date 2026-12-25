import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const cities = pgTable(
  'cities',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    district: text('district').notNull(),
    districtKey: text('district_key').notNull(),
    state: text('state').notNull().default('Andhra Pradesh'),
    tagline: text('tagline').notNull(),
    description: text('description').notNull(),
    tagsLabel: text('tags_label').notNull(),
    interests: text('interests').array().notNull().default([]),
    status: text('status').notNull().default('published'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('cities_status_sort_idx').on(table.status, table.sortOrder)],
);

export const localities = pgTable(
  'localities',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    cityId: uuid('city_id')
      .notNull()
      .references(() => cities.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    eyebrow: text('eyebrow').notNull(),
    summary: text('summary').notNull(),
    isFeatured: boolean('is_featured').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('localities_city_slug_uidx').on(table.cityId, table.slug),
    index('localities_city_idx').on(table.cityId),
  ],
);

export const serviceCategories = pgTable('service_categories', {
  slug: text('slug').primaryKey(),
  label: text('label').notNull(),
  eyebrow: text('eyebrow').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});
