import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { LayoutComponent } from './components/layout/layout';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./components/auth/login/login').then(m => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./components/auth/register/register').then(m => m.RegisterComponent),
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./components/dashboard/dashboard').then(m => m.DashboardComponent),
      },
      {
        path: 'events',
        loadComponent: () =>
          import('./components/event-list/event-list').then(m => m.EventsListComponent),
      },
      {
        path: 'events/new',
        loadComponent: () =>
          import('./components/event-form/event-form').then(m => m.EventFormComponent),
      },
      {
        path: 'events/:id',
        loadComponent: () =>
          import('./components/event-view/event-view').then(m => m.EventViewComponent),
      },
      {
        path: 'events/edit/:id',
        loadComponent: () =>
          import('./components/event-form/event-form').then(m => m.EventFormComponent),
      },
       {
        path: 'events/registrations/:id',
        loadComponent: () =>
          import('./components/event-list/event-list').then(m => m.EventsListComponent),
      }
    ],
  },
  { path: '**', redirectTo: 'login' },
];

