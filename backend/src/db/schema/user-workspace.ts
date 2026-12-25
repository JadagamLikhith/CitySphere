import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { users } from './auth.js';
import { cities } from './cities.js';
import { places } from './places.js';

export interface BudgetAmountsJson {
  accommodation: number;
  'food-groceries': number;
  transport: number;
  education: number;
  'lifestyle-leisure': number;
}

export const savedPlaces = pgTable(
  'saved_places',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    placeId: uuid('place_id')
      .notNull()
      .references(() => places.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.placeId] })],
);

export const savedCities = pgTable(
  'saved_cities',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    cityId: uuid('city_id')
      .notNull()
      .references(() => cities.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.cityId] })],
);

export const savedBudgetPlans = pgTable(
  'saved_budget_plans',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    cityId: uuid('city_id')
      .notNull()
      .references(() => cities.id, { onDelete: 'restrict' }),
    profile: text('profile').notNull(),
    lifestyle: text('lifestyle').notNull(),
    accommodationType: text('accommodation_type').notNull(),
    monthlyBudgetInr: integer('monthly_budget_inr').notNull(),
    amounts: jsonb('amounts').$type<BudgetAmountsJson>().notNull(),
    totalMonthlyInr: integer('total_monthly_inr').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('saved_budget_plans_user_idx').on(table.userId, table.updatedAt),
    check('saved_budget_plans_non_negative_budget', sql`${table.monthlyBudgetInr} >= 0`),
    check('saved_budget_plans_non_negative_total', sql`${table.totalMonthlyInr} >= 0`),
  ],
);

export const savedComparisons = pgTable(
  'saved_comparisons',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    citySlugs: text('city_slugs').array().notNull(),
    priorityFocus: text('priority_focus').notNull(),
    label: text('label').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('saved_comparisons_user_idx').on(table.userId, table.createdAt)],
);

export const userActivity = pgTable(
  'user_activity',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    action: text('action').notNull(),
    targetLabel: text('target_label').notNull(),
    targetRoute: text('target_route').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('user_activity_user_created_idx').on(table.userId, table.createdAt)],
);
