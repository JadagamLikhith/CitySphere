import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  HostListener,
  OnDestroy,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { PlatformService } from '../../../core/platform/platform.service';
import { ButtonComponent } from '../../../shared/ui';
import { AdminConfirmRequest } from '../admin-dashboard.data';

@Component({
  selector: 'app-admin-confirm-dialog',
  imports: [ButtonComponent],
  templateUrl: './admin-confirm-dialog.component.html',
  styleUrl: './admin-confirm-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminConfirmDialogComponent implements OnDestroy {
  readonly request = input<AdminConfirmRequest | null>(null);
  readonly cancelled = output<void>();
  readonly confirmed = output<void>();

  private readonly platform = inject(PlatformService);
  private readonly doc = inject(DOCUMENT);
  private readonly dialogPanel = viewChild<ElementRef<HTMLElement>>('dialogPanel');

  private previousFocus: HTMLElement | null = null;
  private previousBodyOverflow: string | null = null;

  constructor() {
    effect(() => {
      const active = this.request();
      if (!this.platform.isBrowser) {
        return;
      }
      if (active) {
        if (!this.previousFocus && this.doc.activeElement instanceof HTMLElement) {
          this.previousFocus = this.doc.activeElement;
        }
        if (this.previousBodyOverflow === null) {
          this.previousBodyOverflow = this.doc.body.style.overflow;
          this.doc.body.style.overflow = 'hidden';
        }
        queueMicrotask(() => this.focusFirstElement());
      } else {
        this.restoreEnvironment();
      }
    });
  }

  ngOnDestroy(): void {
    this.restoreEnvironment();
  }

  private getFocusable(): HTMLElement[] {
    const root = this.dialogPanel()?.nativeElement;
    if (!root) {
      return [];
    }
    return Array.from(
      root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
  }

  private focusFirstElement(): void {
    const items = this.getFocusable();
    (items[0] ?? this.dialogPanel()?.nativeElement)?.focus();
  }

  private restoreEnvironment(): void {
    if (!this.platform.isBrowser) {
      return;
    }
    if (this.previousBodyOverflow !== null) {
      this.doc.body.style.overflow = this.previousBodyOverflow;
      this.previousBodyOverflow = null;
    }
    if (this.previousFocus) {
      this.previousFocus.focus();
      this.previousFocus = null;
    }
  }

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (!this.request()) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.cancelled.emit();
      return;
    }
    if (event.key === 'Tab') {
      const items = this.getFocusable();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = this.doc.activeElement as HTMLElement | null;
      if (
        event.shiftKey &&
        (active === first || !this.dialogPanel()?.nativeElement.contains(active))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (active === last || !this.dialogPanel()?.nativeElement.contains(active))
      ) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  protected onBackdropClick(): void {
    this.cancelled.emit();
  }
}
