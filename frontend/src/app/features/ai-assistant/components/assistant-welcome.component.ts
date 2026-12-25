import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AssistantSuggestedPrompt } from '../ai-assistant.data';

@Component({
  selector: 'app-assistant-welcome',
  templateUrl: './assistant-welcome.component.html',
  styleUrl: './assistant-welcome.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantWelcomeComponent {
  readonly prompts = input.required<readonly AssistantSuggestedPrompt[]>();
  readonly selectPrompt = output<string>();
}
