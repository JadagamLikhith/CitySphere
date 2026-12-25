import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AssistantThread } from '../ai-assistant.data';
import { AssistantRecommendationCardComponent } from './assistant-recommendation-card.component';

@Component({
  selector: 'app-assistant-thread',
  imports: [RouterLink, AssistantRecommendationCardComponent],
  templateUrl: './assistant-thread.component.html',
  styleUrl: './assistant-thread.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantThreadComponent {
  readonly thread = input.required<AssistantThread>();
  readonly selectFollowUp = output<string>();
}
