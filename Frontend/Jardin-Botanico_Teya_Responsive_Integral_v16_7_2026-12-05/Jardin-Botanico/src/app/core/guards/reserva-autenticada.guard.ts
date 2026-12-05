import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** La lectura de eventos es pública; crear una reserva requiere una sesión real. */
export const reservaAutenticadaGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const usuario = await auth.obtenerUsuarioActual();
  if (usuario) return true;
  return router.createUrlTree(['/cuenta'], {
    queryParams: { returnUrl: state.url }
  });
};
