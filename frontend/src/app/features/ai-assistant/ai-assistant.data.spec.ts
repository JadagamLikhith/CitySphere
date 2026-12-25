import { isKnownPlaceRouteSlug } from '../../shared/data/cities.data';
import {
  DEFAULT_ASSISTANT_CITY,
  INITIAL_SEEDED_THREADS,
  buildAssistantQueryParams,
  buildAssistantReply,
  buildSuggestedPromptsForCity,
  resolveAssistantUrlState,
} from './ai-assistant.data';

describe('ai-assistant.data', () => {
  it('resolves and canonicalizes assistant URL query parameters safely', () => {
    expect(
      resolveAssistantUrlState({ city: 'unknown', chat: 'bad-id', q: '  hello   world  ' }),
    ).toEqual({
      city: DEFAULT_ASSISTANT_CITY,
      chat: null,
      q: 'hello world',
    });

    expect(
      resolveAssistantUrlState({ city: 'Guntur', chat: 'student-budget-guntur', q: null }),
    ).toEqual({
      city: 'guntur',
      chat: 'student-budget-guntur',
      q: null,
    });

    expect(
      buildAssistantQueryParams({
        city: 'vijayawada',
        chat: 'hospitals-benz-circle',
        q: null,
      }),
    ).toEqual({
      city: null,
      chat: null,
      q: null,
    });

    expect(
      buildAssistantQueryParams({
        city: 'tirupati',
        chat: 'weekend-around-tirupati',
        q: 'hospitals',
      }),
    ).toEqual({
      city: 'tirupati',
      chat: 'weekend-around-tirupati',
      q: 'hospitals',
    });
  });

  it('produces Figma-aligned prompts for Vijayawada and dynamic prompts for other pilot cities', () => {
    const vijayawadaPrompts = buildSuggestedPromptsForCity('vijayawada').map((p) => p.text);
    expect(vijayawadaPrompts).toEqual([
      'Find affordable PGs near colleges in Vijayawada.',
      'Compare living costs in Vijayawada and Visakhapatnam.',
      'Find hospitals near Benz Circle.',
      'Plan a student-friendly lifestyle in Guntur.',
    ]);

    const gunturPrompts = buildSuggestedPromptsForCity('guntur').map((p) => p.text);
    expect(gunturPrompts[0]).toBe('Find affordable PGs near colleges in Guntur.');
    expect(gunturPrompts[2]).toBe('Find hospitals near Brodipet.');
    expect(gunturPrompts[3]).toBe('Plan a student-friendly lifestyle in Vijayawada.');
  });

  it('resolves aliases, locality hints, ₹ visit budgets, Phase 4.7 cost baselines, and valid place links', () => {
    const vizagReply = buildAssistantReply({
      prompt: 'Find hospitals near Vizag with ₹1,500 budget',
      activeCitySlug: 'vijayawada',
    });
    expect(vizagReply.resolvedCitySlug).toBe('visakhapatnam');
    expect(vizagReply.budgetContext.totalCapLabel).toBe('₹1,500');
    expect(vizagReply.budgetContext.primaryValue).toBe('Up to ₹1,200');
    expect(vizagReply.budgetContext.secondaryValue).toBe('₹300');
    expect(vizagReply.assistantMessage.alert?.kind).toBe('medical');
    for (const card of vizagReply.assistantMessage.cards ?? []) {
      expect(isKnownPlaceRouteSlug(card.placeSlug)).toBe(true);
    }

    const compareReply = buildAssistantReply({
      prompt: 'Compare living costs in Bezawada and Guntur',
      activeCitySlug: 'tirupati',
    });
    expect(compareReply.resolvedCitySlug).toBe('vijayawada');
    expect(compareReply.assistantMessage.headline).toContain('₹16,500');
    expect(compareReply.assistantMessage.headline).toContain('₹14,500');

    for (const thread of INITIAL_SEEDED_THREADS) {
      for (const msg of thread.messages) {
        for (const card of msg.cards ?? []) {
          expect(isKnownPlaceRouteSlug(card.placeSlug)).toBe(true);
        }
      }
      for (const nearby of thread.nearbyItems) {
        expect(isKnownPlaceRouteSlug(nearby.placeSlug)).toBe(true);
      }
    }
  });
});
