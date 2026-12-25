import { Injectable, signal } from '@angular/core';
import { getPilotCityBySlug } from '../../shared/data/cities.data';
import {
  AssistantThread,
  DEFAULT_ASSISTANT_CITY,
  INITIAL_SEEDED_THREADS,
  buildAssistantReply,
  buildMonthlyBudgetContext,
  buildNearbyItemsForCity,
  normalizeAssistantQuery,
} from './ai-assistant.data';

export interface AssistantPrivacySettings {
  readonly showNearbyContext: boolean;
  readonly showBudgetContext: boolean;
}

function freezeThread(thread: AssistantThread): AssistantThread {
  return Object.freeze({
    ...thread,
    messages: Object.freeze([...thread.messages]),
    nearbyItems: Object.freeze([...thread.nearbyItems]),
  });
}

/**
 * In-memory prototype conversation store for AI City Assistant.
 *
 * IMPORTANT:
 * - SSR-safe: stores no state in localStorage, sessionStorage, or cookies.
 * - Prototype-only until Phase 5+ Node.js backend `/assistant/conversations` endpoints are connected.
 */
@Injectable({ providedIn: 'root' })
export class AiAssistantSessionService {
  readonly isPrototypeOnly = true;

  private readonly threadsSignal = signal<readonly AssistantThread[]>(
    INITIAL_SEEDED_THREADS.map(freezeThread),
  );
  private readonly privacySignal = signal<AssistantPrivacySettings>({
    showNearbyContext: true,
    showBudgetContext: true,
  });
  private nextSequence = INITIAL_SEEDED_THREADS.length + 1;
  private nextMessageSeq = 1;

  readonly threads = this.threadsSignal.asReadonly();
  readonly privacySettings = this.privacySignal.asReadonly();

  createFreshConversation(citySlug: string): AssistantThread {
    const city = getPilotCityBySlug(citySlug) ?? getPilotCityBySlug(DEFAULT_ASSISTANT_CITY)!;
    const sequenceNumber = this.nextSequence++;
    const nearby = buildNearbyItemsForCity(city.slug);
    const created = freezeThread({
      id: `chat-${sequenceNumber}`,
      sequenceNumber,
      title: `New ${city.name} chat #${sequenceNumber}`,
      citySlug: city.slug,
      updatedAt: 'Just now',
      group: 'today',
      localitySlug: nearby.locality.slug,
      localityName: nearby.locality.name,
      dividerLabel: `TODAY · ${city.name.toUpperCase()} PREVIEW SESSION`,
      isSeededExample: false,
      messages: [],
      nearbyItems: nearby.items,
      budgetContext: buildMonthlyBudgetContext(city.slug),
    });

    this.threadsSignal.update((current) => [created, ...current]);
    return created;
  }

  sendPrompt(params: {
    readonly threadId: string;
    readonly prompt: string;
    readonly activeCitySlug: string;
  }): AssistantThread {
    const normalizedPrompt = normalizeAssistantQuery(params.prompt);
    const reply = buildAssistantReply({
      prompt: normalizedPrompt,
      activeCitySlug: params.activeCitySlug,
    });

    const userMsgId = `user-msg-${this.nextMessageSeq++}`;
    const assistantMsgId = `assistant-msg-${this.nextMessageSeq++}`;

    const userMessage = {
      id: userMsgId,
      role: 'user' as const,
      createdAt: 'Just now',
      content: normalizedPrompt,
    };

    const assistantMessage = {
      ...reply.assistantMessage,
      id: assistantMsgId,
    };

    let updatedThread: AssistantThread | null = null;
    this.threadsSignal.update((current) =>
      current.map((thread) => {
        if (thread.id !== params.threadId) {
          return thread;
        }
        const isFirstUserPromptInBlankChat =
          !thread.isSeededExample && thread.messages.length === 0;
        const shortTitle =
          normalizedPrompt.length > 36
            ? `${normalizedPrompt.slice(0, 33).trimEnd()}…`
            : normalizedPrompt;

        updatedThread = freezeThread({
          ...thread,
          title: isFirstUserPromptInBlankChat ? shortTitle : thread.title,
          citySlug: reply.resolvedCitySlug,
          localitySlug: reply.locality.slug,
          localityName: reply.locality.name,
          updatedAt: 'Just now',
          group: 'today',
          dividerLabel: thread.isSeededExample
            ? thread.dividerLabel
            : `TODAY · ${(getPilotCityBySlug(reply.resolvedCitySlug)?.name ?? 'City').toUpperCase()} SESSION`,
          messages: [...thread.messages, userMessage, assistantMessage],
          nearbyItems: reply.nearbyItems,
          budgetContext: reply.budgetContext,
        });
        return updatedThread;
      }),
    );

    if (updatedThread) {
      return updatedThread;
    }

    const fresh = this.createFreshConversation(reply.resolvedCitySlug);
    return this.sendPrompt({
      threadId: fresh.id,
      prompt: normalizedPrompt,
      activeCitySlug: reply.resolvedCitySlug,
    });
  }

  updateThreadCityContext(threadId: string, citySlug: string): void {
    const city = getPilotCityBySlug(citySlug);
    if (!city) {
      return;
    }
    const nearby = buildNearbyItemsForCity(city.slug);
    const budgetContext = buildMonthlyBudgetContext(city.slug);

    this.threadsSignal.update((current) =>
      current.map((thread) => {
        if (thread.id !== threadId) {
          return thread;
        }
        return freezeThread({
          ...thread,
          citySlug: city.slug,
          localitySlug: nearby.locality.slug,
          localityName: nearby.locality.name,
          nearbyItems: nearby.items,
          budgetContext:
            thread.messages.length === 0 || !thread.isSeededExample
              ? budgetContext
              : thread.budgetContext,
        });
      }),
    );
  }

  togglePrivacySetting(key: keyof AssistantPrivacySettings): void {
    this.privacySignal.update((current) => ({
      ...current,
      [key]: !current[key],
    }));
  }

  resetToSeeded(): void {
    this.threadsSignal.set(INITIAL_SEEDED_THREADS.map(freezeThread));
    this.privacySignal.set({
      showNearbyContext: true,
      showBudgetContext: true,
    });
    this.nextSequence = INITIAL_SEEDED_THREADS.length + 1;
    this.nextMessageSeq = 1;
  }
}
