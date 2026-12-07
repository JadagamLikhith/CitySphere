import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { PublicLayoutComponent } from './public-layout.component';

@Component({ template: '<p>Dummy</p>' })
class DummyRouteComponent {}

describe('PublicLayoutComponent', () => {
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicLayoutComponent],
      providers: [
        provideRouter([
          {
            path: '',
            component: PublicLayoutComponent,
            children: [
              {
                path: '',
                pathMatch: 'full',
                data: { showFooter: true },
                component: DummyRouteComponent,
              },
              {
                path: 'map',
                data: { showFooter: false },
                component: DummyRouteComponent,
              },
              {
                path: 'assistant',
                data: { showFooter: false },
                component: DummyRouteComponent,
              },
              {
                path: 'explore',
                children: [
                  {
                    path: 'nested',
                    data: { showFooter: false },
                    component: DummyRouteComponent,
                  },
                ],
              },
            ],
          },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  it('shows footer on standard public routes and hides it on /map, /assistant, and nested showFooter:false routes', async () => {
    await router.navigateByUrl('/');
    const fixture = TestBed.createComponent(PublicLayoutComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-footer')).not.toBeNull();

    await router.navigateByUrl('/map');
    fixture.detectChanges();
    expect(el.querySelector('app-footer')).toBeNull();

    await router.navigateByUrl('/assistant');
    fixture.detectChanges();
    expect(el.querySelector('app-footer')).toBeNull();

    await router.navigateByUrl('/explore/nested');
    fixture.detectChanges();
    expect(el.querySelector('app-footer')).toBeNull();

    await router.navigateByUrl('/');
    fixture.detectChanges();
    expect(el.querySelector('app-footer')).not.toBeNull();
  });
});
