
import { Routes } from '@angular/router';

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
            import('./pages/auth/pending/pending').then(m => m.Pending)
    },
    {
        path: '**',
        redirectTo: 'login'
    }
];
