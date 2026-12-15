import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { PlatformService } from '../../../core/platform/platform.service';
import { ButtonComponent } from '../../../shared/ui';
import { PlaceDetailsRecord, PlaceGallerySlide } from '../place-details.data';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

interface ScrollLockSnapshot {
  readonly scrollX: number;
  readonly scrollY: number;
  readonly htmlOverflow: string;
  readonly bodyOverflow: string;
  readonly bodyPosition: string;
  readonly bodyTop: string;
  readonly bodyLeft: string;
  readonly bodyRight: string;
  readonly bodyPaddingRight: string;
}

@Component({
  selector: 'app-place-gallery',
  imports: [ButtonComponent],
  templateUrl: './place-gallery.component.html',
  styleUrl: './place-gallery.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onDocumentKeydown($event)',
  },
})
export class PlaceGalleryComponent {
  readonly place = input.required<PlaceDetailsRecord>();

  private readonly document = inject(DOCUMENT);
  private readonly platform = inject(PlatformService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly viewGalleryWrap = viewChild<ElementRef<HTMLElement>>('viewGalleryWrap');
  private readonly dialogContainer = viewChild<ElementRef<HTMLElement>>('dialogContainer');
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  private lastTriggerElement: HTMLElement | null = null;
  private scrollLockSnapshot: ScrollLockSnapshot | null = null;

  protected readonly galleryOpen = signal(false);
  protected readonly activeSlideIndex = signal(0);

  protected readonly slides = computed<readonly PlaceGallerySlide[]>(() => [
    this.place().heroSlide,
    this.place().secondarySlides[0],
    this.place().secondarySlides[1],
  ]);

  protected readonly activeSlide = computed(
    () => this.slides()[this.activeSlideIndex()] ?? this.place().heroSlide,
  );

  constructor() {
    effect(() => {
      const btn = this.closeBtn()?.nativeElement;
      if (this.platform.isBrowser && this.galleryOpen() && btn) {
        btn.focus();
      }
    });

    this.destroyRef.onDestroy(() => {
      this.restoreBodyScroll();
    });
  }

  protected openGallery(startIndex = 0): void {
    this.captureTriggerElement();
    this.activeSlideIndex.set(startIndex);
    this.galleryOpen.set(true);
    this.lockBodyScroll();
  }

  protected closeGallery(): void {
    if (!this.galleryOpen()) {
      return;
    }

    const trigger = this.lastTriggerElement;
    this.lastTriggerElement = null;
    this.galleryOpen.set(false);
    this.restoreBodyScroll();

    if (this.platform.isBrowser && trigger?.isConnected) {
      trigger.focus({ preventScroll: true });
    }
  }

  protected selectSlide(index: number): void {
    this.activeSlideIndex.set(index);
  }

  protected stepSlide(delta: number): void {
    const total = this.slides().length;
    this.activeSlideIndex.update((current) => (current + delta + total) % total);
  }

  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.platform.isBrowser || !this.galleryOpen()) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeGallery();
      return;
    }

    if (event.key === 'Tab') {
      this.trapDialogFocus(event);
    }
  }

  private captureTriggerElement(): void {
    if (!this.platform.isBrowser) {
      this.lastTriggerElement = null;
      return;
    }

    const active = this.document.activeElement;
    const isDocumentActive =
      active instanceof HTMLElement &&
      active !== this.document.body &&
      active !== this.document.documentElement;

    this.lastTriggerElement = isDocumentActive
      ? active
      : (this.viewGalleryWrap()?.nativeElement.querySelector<HTMLElement>('button') ?? null);
  }

  private trapDialogFocus(event: KeyboardEvent): void {
    const dialogEl = this.dialogContainer()?.nativeElement;
    if (!dialogEl) {
      return;
    }

    const focusables = this.getFocusableElements(dialogEl);
    if (focusables.length === 0) {
      event.preventDefault();
      dialogEl.focus();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = this.document.activeElement;

    if (!(active instanceof HTMLElement) || !dialogEl.contains(active)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
      return;
    }

    if (event.shiftKey && (active === first || active === dialogEl)) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private getFocusableElements(container: HTMLElement): HTMLElement[] {
    const view = this.document.defaultView;
    return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => {
      if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
        return false;
      }
      if (el.closest('[hidden], [inert]')) {
        return false;
      }
      if (view) {
        const style = view.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') {
          return false;
        }
      }
      return el.tabIndex >= 0;
    });
  }

  private lockBodyScroll(): void {
    if (!this.platform.isBrowser || this.scrollLockSnapshot !== null) {
      return;
    }

    const view = this.document.defaultView;
    const html = this.document.documentElement;
    const body = this.document.body;
    const scrollX = view?.scrollX ?? 0;
    const scrollY = view?.scrollY ?? 0;
    const scrollbarWidth = view ? Math.max(0, view.innerWidth - html.clientWidth) : 0;

    this.scrollLockSnapshot = {
      scrollX,
      scrollY,
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyPaddingRight: body.style.paddingRight,
    };

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    if (scrollbarWidth > 0 && !body.style.paddingRight) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }
  }

  private restoreBodyScroll(): void {
    if (!this.platform.isBrowser || this.scrollLockSnapshot === null) {
      return;
    }

    const snapshot = this.scrollLockSnapshot;
    this.scrollLockSnapshot = null;

    const html = this.document.documentElement;
    const body = this.document.body;
    html.style.overflow = snapshot.htmlOverflow;
    body.style.overflow = snapshot.bodyOverflow;
    body.style.position = snapshot.bodyPosition;
    body.style.top = snapshot.bodyTop;
    body.style.left = snapshot.bodyLeft;
    body.style.right = snapshot.bodyRight;
    body.style.paddingRight = snapshot.bodyPaddingRight;

    const view = this.document.defaultView;
    if (view && (snapshot.scrollX !== 0 || snapshot.scrollY !== 0)) {
      view.scrollTo(snapshot.scrollX, snapshot.scrollY);
    }
  }
}
