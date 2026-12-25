import { index, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { cities } from './cities.js';

export interface UserPreferencesJson {
  cityRecommendations: boolean;
  budgetReminders: boolean;
  productUpdates: boolean;
  personalizedRecommendations: boolean;
  publicProfile: boolean;
  saveRecentActivity: boolean;
}

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: text('role').notNull().default('user'),
    status: text('status').notNull().default('active'),
    preferredCityId: uuid('preferred_city_id').references(() => cities.id, {
      onDelete: 'set null',
    }),
    preferredState: text('preferred_state').notNull().default('Andhra Pradesh'),
    mobileMasked: text('mobile_masked'),
    interests: text('interests').array().notNull().default([]),
    preferences: jsonb('preferences').$type<UserPreferencesJson>().notNull().default({
      cityRecommendations: true,
      budgetReminders: true,
      productUpdates: false,
      personalizedRecommendations: true,
      publicProfile: false,
      saveRecentActivity: true,
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('users_role_status_idx').on(table.role, table.status)],
);

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    userAgent: text('user_agent'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('sessions_user_expires_idx').on(table.userId, table.expiresAt)],
);

export const passwordResetTokens = pgTable(
  'password_reset_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('password_reset_user_idx').on(table.userId)],
);
