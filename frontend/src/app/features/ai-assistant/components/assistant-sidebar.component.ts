import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { PlatformService } from '../../../core/platform/platform.service';
import { ButtonComponent } from '../../../shared/ui';
import { AssistantPrivacySettings } from '../ai-assistant-session.service';
import { AssistantThread } from '../ai-assistant.data';

@Component({
  selector: 'app-assistant-sidebar',
  imports: [ButtonComponent],
  templateUrl: './assistant-sidebar.component.html',
  styleUrl: './assistant-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantSidebarComponent {
  private readonly platform = inject(PlatformService);

  readonly todayThreads = input.required<readonly AssistantThread[]>();
  readonly previousThreads = input.required<readonly AssistantThread[]>();
  readonly activeThreadId = input.required<string>();
  readonly privacySettings = input.required<AssistantPrivacySettings>();
  readonly mobileOpen = input<boolean>(false);

  readonly selectThread = output<string>();
  readonly newChat = output<void>();
  readonly closeMobile = output<void>();
  readonly togglePrivacySetting = output<keyof AssistantPrivacySettings>();
  readonly resetSession = output<void>();

  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  protected readonly privacyExpanded = signal<boolean>(false);

  constructor() {
    effect(() => {
      const btn = this.closeBtn();
      if (this.mobileOpen() && btn && this.platform.isBrowser) {
        btn.nativeElement.focus();
      }
    });
  }

  protected onTogglePrivacyPanel(): void {
    this.privacyExpanded.update((open) => !open);
  }
}
