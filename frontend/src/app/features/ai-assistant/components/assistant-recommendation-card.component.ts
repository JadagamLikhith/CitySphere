import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AssistantRecommendationCard } from '../ai-assistant.data';

@Component({
  selector: 'app-assistant-recommendation-card',
  imports: [RouterLink],
  templateUrl: './assistant-recommendation-card.component.html',
  styleUrl: './assistant-recommendation-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantRecommendationCardComponent {
  readonly card = input.required<AssistantRecommendationCard>();
}
