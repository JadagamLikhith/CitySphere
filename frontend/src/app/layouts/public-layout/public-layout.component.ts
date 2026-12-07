import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  ActivationEnd,
  NavigationEnd,
  Router,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-public-layout',
  imports: [NavbarComponent, FooterComponent, RouterOutlet],
  templateUrl: './public-layout.component.html',
  styleUrl: './public-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicLayoutComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly showFooter = signal(this.readDeepestShowFooter());

  constructor() {
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd | ActivationEnd =>
            event instanceof NavigationEnd || event instanceof ActivationEnd,
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.showFooter.set(this.readDeepestShowFooter());
      });
  }

  private readDeepestShowFooter(): boolean {
    let current: ActivatedRoute | null = this.activatedRoute;
    while (current?.firstChild) {
      current = current.firstChild;
    }

    const flag = current?.snapshot?.data?.['showFooter'];
    return typeof flag === 'boolean' ? flag : true;
  }
}
