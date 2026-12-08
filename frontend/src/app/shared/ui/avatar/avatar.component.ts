import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';

export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarStatus = 'online' | 'offline' | 'busy' | null;

@Component({
  selector: 'app-avatar',
  templateUrl: './avatar.component.html',
  styleUrl: './avatar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent {
  readonly name = input<string>('CitySphere');
  readonly src = input<string | null>(null);
  readonly alt = input<string | null>(null);
  readonly size = input<AvatarSize>('md');
  readonly status = input<AvatarStatus>(null);

  protected readonly imageFailed = linkedSignal(() => {
    this.src();
    return false;
  });

  protected readonly showImage = computed(() => Boolean(this.src()) && !this.imageFailed());

  protected readonly initials = computed(() => {
    const parts = this.name().trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
      return 'CS';
    }
    return parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  });

  protected handleImageError(): void {
    this.imageFailed.set(true);
  }
}
