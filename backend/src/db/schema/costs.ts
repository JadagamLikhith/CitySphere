import { sql } from 'drizzle-orm';
import { check, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { cities } from './cities.js';

export const costBaselines = pgTable(
  'cost_baselines',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    cityId: uuid('city_id')
      .notNull()
      .references(() => cities.id, { onDelete: 'cascade' }),
    profile: text('profile').notNull(),
    lifestyle: text('lifestyle').notNull(),
    accommodationType: text('accommodation_type').notNull(),
    accommodationInr: integer('accommodation_inr').notNull(),
    foodGroceriesInr: integer('food_groceries_inr').notNull(),
    transportInr: integer('transport_inr').notNull(),
    educationInr: integer('education_inr').notNull(),
    lifestyleLeisureInr: integer('lifestyle_leisure_inr').notNull(),
    estimateType: text('estimate_type').notNull().default('illustrative'),
    methodology: text('methodology').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('cost_baselines_unique_key_uidx').on(
      table.cityId,
      table.profile,
      table.lifestyle,
      table.accommodationType,
    ),
    check('cost_baselines_non_negative_acc', sql`${table.accommodationInr} >= 0`),
    check('cost_baselines_non_negative_food', sql`${table.foodGroceriesInr} >= 0`),
    check('cost_baselines_non_negative_transport', sql`${table.transportInr} >= 0`),
    check('cost_baselines_non_negative_edu', sql`${table.educationInr} >= 0`),
    check('cost_baselines_non_negative_life', sql`${table.lifestyleLeisureInr} >= 0`),
  ],
);
