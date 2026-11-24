
import { Injector, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import type { UserRole, UserStatus } from '../models/user.model';

export const userAccessGuard: CanActivateFn = async (route) => {
  const injector = inject(Injector);
  const router = inject(Router);

  try {
    // Load AuthService only when the guard is executed
    const { AuthService } = await import('../services/auth.service');

    const authService = injector.get(AuthService);

    const user = await authService.getCurrentUserProfile();

    if (!user) {
      return router.createUrlTree(['/login']);
    }

    const allowedStatuses =
      route.data['statuses'] as UserStatus[] | undefined;

    if (allowedStatuses && !allowedStatuses.includes(user.status)) {
      if (user.status === 'pending') {
        return router.createUrlTree(['/pending']);
      }

      return router.createUrlTree(['/login']);
    }

    const allowedRoles =
      route.data['roles'] as UserRole[] | undefined;

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return router.createUrlTree(['/login']);
    }

    return true;

  } catch (error) {
    console.error('Route access error:', error);
    return router.createUrlTree(['/login']);
  }
};
