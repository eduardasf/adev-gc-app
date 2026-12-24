import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.estaLogado()) {
    return true;
  }

  return router.createUrlTree(['/admin/login']);
};

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.estaLogado()) {
    return router.createUrlTree(['/admin']);
  }

  return true;
};

export const adminOnlyGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.ehAdministrador()) {
    return true;
  }

  return router.createUrlTree(['/admin']);
};

export function permissaoGuard(modulo: string): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.temPermissao(modulo)) {
      return true;
    }

    return router.createUrlTree(['/admin']);
  };
}
