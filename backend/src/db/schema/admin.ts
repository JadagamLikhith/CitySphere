import { sql } from 'drizzle-orm';
import {
  bigserial,
  boolean,
  check,
  index,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { users } from './auth.js';
import { places } from './places.js';

export interface VerificationDocumentJson {
  label: string;
  sizeLabel: string;
}

export interface VerificationHistoryJson {
  timestamp: string;
  note: string;
}

export const verificationRequests = pgTable(
  'verification_requests',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    code: text('code').notNull().unique(),
    placeId: uuid('place_id')
      .notNull()
      .references(() => places.id, { onDelete: 'cascade' }),
    submittedByLabel: text('submitted_by_label').notNull(),
    assignedAdminId: uuid('assigned_admin_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    status: text('status').notNull().default('pending'),
    checklistNameMatch: boolean('checklist_name_match').notNull().default(false),
    checklistAddressMatch: boolean('checklist_address_match').notNull().default(false),
    adminNote: text('admin_note').notNull().default(''),
    documents: jsonb('documents').$type<VerificationDocumentJson[]>().notNull().default([]),
    history: jsonb('history').$type<VerificationHistoryJson[]>().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('verification_requests_status_idx').on(table.status, table.createdAt)],
);

export const userReports = pgTable(
  'user_reports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    code: text('code').notNull().unique(),
    placeId: uuid('place_id')
      .notNull()
      .references(() => places.id, { onDelete: 'cascade' }),
    reporterUserId: uuid('reporter_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    issueType: text('issue_type').notNull(),
    statement: text('statement').notNull(),
    status: text('status').notNull().default('open'),
    adminNote: text('admin_note').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('user_reports_status_idx').on(table.status, table.createdAt)],
);

export const rolePermissions = pgTable('role_permissions', {
  roleKey: text('role_key').primaryKey(),
  label: text('label').notNull(),
  citiesAndListings: boolean('cities_and_listings').notNull().default(false),
  verifyListings: boolean('verify_listings').notNull().default(false),
  usersAndReports: boolean('users_and_reports').notNull().default(false),
  platformAndRoles: boolean('platform_and_roles').notNull().default(false),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const platformSettings = pgTable(
  'platform_settings',
  {
    id: smallint('id').primaryKey().default(1),
    defaultRegion: text('default_region').notNull().default('Andhra Pradesh'),
    reviewInterval: text('review_interval').notNull().default('90 days'),
    supportEmail: text('support_email').notNull().default('support@citysphere.example'),
    requireEvidence: boolean('require_evidence').notNull().default(true),
    dailyDigest: boolean('daily_digest').notNull().default(true),
    labelIllustrativeCosts: boolean('label_illustrative_costs').notNull().default(true),
    maintenanceMode: boolean('maintenance_mode').notNull().default(false),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [check('platform_settings_singleton', sql`${table.id} = 1`)],
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    actorName: text('actor_name').notNull(),
    action: text('action').notNull(),
    area: text('area').notNull(),
    entityType: text('entity_type'),
    entityId: text('entity_id'),
    detail: text('detail').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('audit_logs_created_idx').on(table.createdAt),
    index('audit_logs_actor_idx').on(table.actorUserId),
    index('audit_logs_entity_idx').on(table.entityType, table.entityId),
  ],
);
