import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ButtonComponent } from '../../../shared/ui';
import { ASSISTANT_PROMPT_DISCLAIMERS, ASSISTANT_REFINE_CHIPS } from '../ai-assistant.data';

@Component({
  selector: 'app-assistant-composer',
  imports: [ButtonComponent],
  templateUrl: './assistant-composer.component.html',
  styleUrl: './assistant-composer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantComposerComponent {
  readonly draft = input.required<string>();
  readonly cityName = input.required<string>();
  readonly localityName = input.required<string>();
  readonly showRefinements = input<boolean>(false);

  readonly draftChange = output<string>();
  readonly sendPrompt = output<void>();
  readonly applyRefinement = output<string>();

  private readonly textareaEl = viewChild<ElementRef<HTMLTextAreaElement>>('composerTextarea');

  protected readonly refineChips = ASSISTANT_REFINE_CHIPS;
  protected readonly disclaimerText = ASSISTANT_PROMPT_DISCLAIMERS.composer;
  protected readonly canSend = computed(() => this.draft().trim().length > 0);

  focusInput(): void {
    this.textareaEl()?.nativeElement.focus();
  }

  protected onInput(event: Event): void {
    this.draftChange.emit((event.target as HTMLTextAreaElement).value);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (this.canSend()) {
        this.sendPrompt.emit();
      }
    }
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.canSend()) {
      this.sendPrompt.emit();
    }
  }
}
