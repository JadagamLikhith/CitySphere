import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type CardTone = 'default' | 'soft' | 'pale' | 'navy';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  readonly tone = input<CardTone>('default');
  readonly padding = input<CardPadding>('md');
  readonly interactive = input<boolean>(false);
}
