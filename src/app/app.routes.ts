
import { Routes } from '@angular/router';
import { userAccessGuard } from './guards/user-access.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () =>
            import('./pages/auth/login/login').then(m => m.Login)
    },
    {
        path: 'register',
        loadComponent: () =>
            import('./pages/auth/register/register').then(m => m.Register)
    },
    {
        path: 'pending',
        loadComponent: () =>
            import('./pages/auth/pending/pending').then(m => m.Pending),
        canActivate: [userAccessGuard],
        data: { statuses: ['pending'] }
    },
    {
        path: 'admin',
        loadComponent: () =>
            import('./pages/admin/dashboard/dashboard').then(m => m.Dashboard),
        canActivate: [userAccessGuard],
        data: {
            roles: ['admin'],
            statuses: ['active']
        }
    },
    {
        path: 'admin/users',
        loadComponent: () =>
            import('./pages/admin/users/users').then(m => m.Users),
        canActivate: [userAccessGuard],
        data: {
            roles: ['admin'],
            statuses: ['active']
        }
    },
    {
        path: '**',
        redirectTo: 'login'
    }
];
