import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AssistantPrivacySettings } from '../ai-assistant-session.service';
import { ASSISTANT_PROMPT_DISCLAIMERS, AssistantThread } from '../ai-assistant.data';

@Component({
  selector: 'app-assistant-context-rail',
  imports: [RouterLink],
  templateUrl: './assistant-context-rail.component.html',
  styleUrl: './assistant-context-rail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantContextRailComponent {
  readonly thread = input.required<AssistantThread>();
  readonly privacySettings = input.required<AssistantPrivacySettings>();
  readonly refineSearch = output<void>();

  protected nearbyDisclaimer(localityName: string): string {
    return ASSISTANT_PROMPT_DISCLAIMERS.nearby(localityName);
  }
}
