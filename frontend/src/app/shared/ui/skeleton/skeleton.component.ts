import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SkeletonVariant = 'text' | 'rect' | 'circle';

@Component({
  selector: 'app-skeleton',
  template: `
    <div class="cs-skeleton-group" aria-hidden="true">
      @for (idx of lineIndices(); track idx) {
        <span
          [class]="'cs-skeleton cs-skeleton--' + variant()"
          [style.width]="
            variant() === 'text' && idx === lineIndices().length - 1 && lines() > 1
              ? '72%'
              : width()
          "
          [style.height]="height()"
        ></span>
      }
    </div>
  `,
  styleUrl: './skeleton.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent {
  readonly variant = input<SkeletonVariant>('text');
  readonly width = input<string>('100%');
  readonly height = input<string>('16px');
  readonly lines = input<number>(1);

  protected readonly lineIndices = computed(() => {
    const count = this.variant() === 'text' ? Math.max(1, this.lines()) : 1;
    return Array.from({ length: count }, (_, idx) => idx);
  });
}
