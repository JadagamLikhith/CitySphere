import { index, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { users } from './auth.js';
import { cities } from './cities.js';

export interface AssistantRecommendationJson {
  placeSlug: string;
  title: string;
  categoryLabel: string;
  summary: string;
}

export const assistantConversations = pgTable(
  'assistant_conversations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    cityId: uuid('city_id').references(() => cities.id, { onDelete: 'set null' }),
    localitySlug: text('locality_slug'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('assistant_conv_user_updated_idx').on(table.userId, table.updatedAt)],
);

export const assistantMessages = pgTable(
  'assistant_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => assistantConversations.id, { onDelete: 'cascade' }),
    role: text('role').notNull(),
    content: text('content').notNull(),
    recommendations: jsonb('recommendations').$type<AssistantRecommendationJson[]>(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('assistant_msg_conv_created_idx').on(table.conversationId, table.createdAt)],
);
