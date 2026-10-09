import {
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal
} from '@angular/core';

import {
  ActivatedRoute,
  NavigationEnd,
  Router
} from '@angular/router';

import {
  filter,
  Subscription
} from 'rxjs';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: false,
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar implements OnInit, OnDestroy {

  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  pageTitle = '';

  currentDateTime = signal('');

  private routerSubscription?: Subscription;
  private timerId?: ReturnType<typeof setInterval>;

  menuItems: MenuItem[] = [
    {
      label: 'Overview',
      icon: 'dashboard',
      route: '/overview'
    },
    {
      label: 'AI Control',
      icon: 'psychology',
      route: '/ai-control'
    },
    {
      label: 'Graph',
      icon: 'show_chart',
      route: '/graph'
    },
    {
      label: 'Alarm History',
      icon: 'history',
      route: '/alarm-history'
    },
    {
      label: 'Alarm Management',
      icon: 'notifications_none',
      route: '/alarm-management'
    },
    {
      label: 'Report',
      icon: 'description',
      route: '/report'
    },
    {
      label: 'User Permission',
      icon: 'person_outline',
      route: '/user-permission'
    }
  ];

  ngOnInit(): void {
    this.updatePageTitle();

    this.routerSubscription = this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd =>
            event instanceof NavigationEnd
        )
      )
      .subscribe(() => {
        this.updatePageTitle();
      });

    // แสดงเวลาทันที
    this.updateDateTime();

    // อัปเดตทุก 1 วินาที
    this.timerId = setInterval(() => {
      this.updateDateTime();
    }, 1000);
  }

  private updatePageTitle(): void {
    let route = this.activatedRoute;

    while (route.firstChild) {
      route = route.firstChild;
    }

    this.pageTitle = route.snapshot.title ?? '';
  }

  private updateDateTime(): void {
    const dateTime = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }).format(new Date());

    this.currentDateTime.set(dateTime);
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();

    if (this.timerId) {
      clearInterval(this.timerId);
    }
  }
}