import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { PlatformService } from '../../core/platform/platform.service';
import {
  PILOT_CITIES,
  getPilotCityBySlug,
  isKnownPilotCitySlug,
} from '../../shared/data/cities.data';
import {
  ASSISTANT_PROMPT_DISCLAIMERS,
  AssistantThread,
  DEFAULT_ASSISTANT_CITY,
  DEFAULT_ASSISTANT_THREAD_ID,
  buildAssistantQueryParams,
  buildMonthlyBudgetContext,
  buildNearbyItemsForCity,
  buildSuggestedPromptsForCity,
  normalizeAssistantQuery,
  resolveAssistantUrlState,
} from './ai-assistant.data';
import {
  AiAssistantSessionService,
  AssistantPrivacySettings,
} from './ai-assistant-session.service';
import { AssistantComposerComponent } from './components/assistant-composer.component';
import { AssistantContextRailComponent } from './components/assistant-context-rail.component';
import { AssistantSidebarComponent } from './components/assistant-sidebar.component';
import { AssistantThreadComponent } from './components/assistant-thread.component';
import { AssistantWelcomeComponent } from './components/assistant-welcome.component';

function hasSyncEpoch(info: unknown): info is { readonly csSyncEpoch: number } {
  return (
    typeof info === 'object' &&
    info !== null &&
    'csSyncEpoch' in info &&
    typeof info.csSyncEpoch === 'number'
  );
}

@Component({
  selector: 'app-ai-assistant',
  imports: [
    AssistantSidebarComponent,
    AssistantWelcomeComponent,
    AssistantThreadComponent,
    AssistantComposerComponent,
    AssistantContextRailComponent,
  ],
  templateUrl: './ai-assistant.component.html',
  styleUrl: './ai-assistant.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscapeKey()',
  },
})
export class AiAssistantComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platform = inject(PlatformService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sessionService = inject(AiAssistantSessionService);

  private readonly drawerToggleBtn = viewChild<ElementRef<HTMLButtonElement>>('drawerToggleBtn');
  private readonly composerRef = viewChild(AssistantComposerComponent);

  private syncEpoch = 0;
  private isDestroyed = false;

  protected readonly allCities = PILOT_CITIES;
  protected readonly previewNotice = ASSISTANT_PROMPT_DISCLAIMERS.previewNotice;
  protected readonly selectedCitySlug = signal<string>(DEFAULT_ASSISTANT_CITY);
  protected readonly activeThreadId = signal<string>(DEFAULT_ASSISTANT_THREAD_ID);
  protected readonly composerDraft = signal<string>('');
  protected readonly showRefinements = signal<boolean>(false);
  protected readonly mobileSidebarOpen = signal<boolean>(false);
  protected readonly liveAnnouncement = signal<string>('');

  protected readonly threads = this.sessionService.threads;
  protected readonly privacySettings = this.sessionService.privacySettings;

  protected readonly todayThreads = computed(() =>
    this.threads().filter((t) => t.group === 'today'),
  );
  protected readonly previousThreads = computed(() =>
    this.threads().filter((t) => t.group === 'previous'),
  );

  protected readonly selectedCityName = computed(
    () => getPilotCityBySlug(this.selectedCitySlug())?.name ?? 'Vijayawada',
  );

  protected readonly suggestedPrompts = computed(() =>
    buildSuggestedPromptsForCity(this.selectedCitySlug()),
  );

  protected readonly activeThread = computed<AssistantThread>(() => {
    const all = this.threads();
    const raw = all.find((t) => t.id === this.activeThreadId()) ?? all[0];
    const activeCity = this.selectedCitySlug();
    if (raw.citySlug === activeCity) {
      return raw;
    }

    const nearby = buildNearbyItemsForCity(activeCity);
    return {
      ...raw,
      citySlug: activeCity,
      localitySlug: nearby.locality.slug,
      localityName: nearby.locality.name,
      nearbyItems: nearby.items,
      budgetContext: buildMonthlyBudgetContext(activeCity),
    };
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.isDestroyed = true;
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const nav = this.router.currentNavigation();
      const syncInfo = nav?.extras?.info;

      if (
        nav?.trigger !== 'popstate' &&
        hasSyncEpoch(syncInfo) &&
        syncInfo.csSyncEpoch <= this.syncEpoch
      ) {
        return;
      }

      this.syncEpoch++;
      const rawCity = params.get('city');
      const rawChat = params.get('chat');
      const rawQ = params.get('q');

      const resolved = resolveAssistantUrlState({
        city: rawCity,
        chat: rawChat,
        q: rawQ,
      });

      this.selectedCitySlug.set(resolved.city);
      if (resolved.chat) {
        this.activeThreadId.set(resolved.chat);
      } else if (nav?.trigger === 'popstate') {
        this.activeThreadId.set(DEFAULT_ASSISTANT_THREAD_ID);
      }
      if (resolved.q) {
        this.composerDraft.set(resolved.q);
      }

      if (this.platform.isBrowser) {
        const canonical = buildAssistantQueryParams(resolved);
        if (rawCity !== canonical.city || rawChat !== canonical.chat || rawQ !== canonical.q) {
          const expectedEpoch = this.syncEpoch;
          queueMicrotask(() => {
            if (this.isDestroyed || this.syncEpoch !== expectedEpoch) {
              return;
            }
            void this.router.navigate([], {
              relativeTo: this.route,
              queryParams: canonical,
              replaceUrl: true,
              info: { csSyncEpoch: expectedEpoch },
            });
          });
        }
      }
    });
  }

  protected onCityChange(event: Event): void {
    const slug = (event.target as HTMLSelectElement).value;
    if (!isKnownPilotCitySlug(slug) || slug === this.selectedCitySlug()) {
      return;
    }

    this.selectedCitySlug.set(slug);
    const currentThread = this.threads().find((t) => t.id === this.activeThreadId());
    if (currentThread && !currentThread.isSeededExample && currentThread.messages.length === 0) {
      this.sessionService.updateThreadCityContext(currentThread.id, slug);
    }
    const cityName = getPilotCityBySlug(slug)?.name ?? slug;
    this.liveAnnouncement.set(`City context changed to ${cityName}.`);
    this.syncUrl(false);
  }

  protected onSelectThread(threadId: string): void {
    const target = this.threads().find((t) => t.id === threadId);
    if (!target) {
      return;
    }

    this.activeThreadId.set(target.id);
    this.selectedCitySlug.set(target.citySlug);
    this.liveAnnouncement.set(`Opened conversation: ${target.title}.`);
    this.closeMobileDrawer(false);
    this.syncUrl(false, target.isSeededExample ? target.id : null);
  }

  protected onNewChat(): void {
    const created = this.sessionService.createFreshConversation(this.selectedCitySlug());
    this.activeThreadId.set(created.id);
    this.composerDraft.set('');
    this.showRefinements.set(false);
    this.liveAnnouncement.set(`Started ${created.title}.`);
    this.closeMobileDrawer(false);
    this.syncUrl(false, null);

    if (this.platform.isBrowser) {
      queueMicrotask(() => this.composerRef()?.focusInput());
    }
  }

  protected onSuggestedOrFollowUpPrompt(promptText: string): void {
    this.submitPromptText(promptText);
  }

  protected onDraftChange(value: string): void {
    this.composerDraft.set(value);
  }

  protected onSendComposer(): void {
    const text = normalizeAssistantQuery(this.composerDraft());
    if (!text) {
      return;
    }
    this.submitPromptText(text);
  }

  protected onRefineSearch(): void {
    this.showRefinements.set(true);
    this.liveAnnouncement.set('Quick search refinement options opened near the message composer.');
    this.composerRef()?.focusInput();
  }

  protected onApplyRefinement(suffix: string): void {
    const existing = this.composerDraft().trim();
    const updated = existing.length > 0 ? `${existing} ${suffix}` : suffix;
    this.composerDraft.set(updated);
    this.composerRef()?.focusInput();
  }

  protected onTogglePrivacySetting(key: keyof AssistantPrivacySettings): void {
    this.sessionService.togglePrivacySetting(key);
    this.liveAnnouncement.set('Updated assistant preview display settings.');
  }

  protected onResetSession(): void {
    this.sessionService.resetToSeeded();
    this.activeThreadId.set(DEFAULT_ASSISTANT_THREAD_ID);
    this.selectedCitySlug.set(DEFAULT_ASSISTANT_CITY);
    this.composerDraft.set('');
    this.showRefinements.set(false);
    this.liveAnnouncement.set('Reset assistant preview session to default examples.');
    this.closeMobileDrawer(false);
    this.syncUrl(true, null);
  }

  protected onOpenMobileDrawer(): void {
    this.mobileSidebarOpen.set(true);
  }

  protected onCloseMobileDrawer(): void {
    this.closeMobileDrawer(true);
  }

  protected onEscapeKey(): void {
    if (this.mobileSidebarOpen()) {
      this.closeMobileDrawer(true);
    }
  }

  private closeMobileDrawer(restoreFocus: boolean): void {
    const wasOpen = this.mobileSidebarOpen();
    this.mobileSidebarOpen.set(false);
    if (wasOpen && restoreFocus && this.platform.isBrowser) {
      queueMicrotask(() => this.drawerToggleBtn()?.nativeElement.focus());
    }
  }

  private submitPromptText(promptText: string): void {
    const normalized = normalizeAssistantQuery(promptText);
    if (!normalized) {
      return;
    }

    const updated = this.sessionService.sendPrompt({
      threadId: this.activeThreadId(),
      prompt: normalized,
      activeCitySlug: this.selectedCitySlug(),
    });

    this.activeThreadId.set(updated.id);
    this.selectedCitySlug.set(updated.citySlug);
    this.composerDraft.set('');
    this.liveAnnouncement.set(
      `Reply added from CitySphere Assistant for ${getPilotCityBySlug(updated.citySlug)?.name ?? updated.citySlug}.`,
    );
    this.syncUrl(false, updated.isSeededExample ? updated.id : null);
  }

  private syncUrl(replaceUrl: boolean, explicitChatId?: string | null): void {
    this.syncEpoch++;
    const expectedEpoch = this.syncEpoch;
    const rawChatId = explicitChatId !== undefined ? explicitChatId : this.activeThreadId();

    const queryParams = buildAssistantQueryParams({
      city: this.selectedCitySlug(),
      chat: rawChatId,
      q: null,
    });

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      replaceUrl,
      info: { csSyncEpoch: expectedEpoch },
    });
  }
}
