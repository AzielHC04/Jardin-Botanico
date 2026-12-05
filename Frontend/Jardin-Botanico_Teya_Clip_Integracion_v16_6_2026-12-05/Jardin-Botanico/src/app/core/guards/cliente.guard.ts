import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
export const clienteGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const usuario = await auth.obtenerUsuarioActual();
  if (!usuario) return router.createUrlTree(['/cuenta']);
  if (await auth.puedeAccederAdmin()) return router.createUrlTree(['/admin']);
  return true;
};
