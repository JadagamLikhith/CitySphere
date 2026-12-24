import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ComparisonCitySlot, ComparisonMatrixRow } from '../city-comparison.data';

@Component({
  selector: 'app-comparison-matrix',
  templateUrl: './comparison-matrix.component.html',
  styleUrl: './comparison-matrix.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComparisonMatrixComponent {
  readonly headingId = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly cornerLabel = input.required<string>();
  readonly slots = input.required<readonly ComparisonCitySlot[]>();
  readonly rows = input.required<readonly ComparisonMatrixRow[]>();
  readonly footnote = input<string | null>(null);
  readonly surfaceTone = input<'white' | 'soft'>('white');
}
