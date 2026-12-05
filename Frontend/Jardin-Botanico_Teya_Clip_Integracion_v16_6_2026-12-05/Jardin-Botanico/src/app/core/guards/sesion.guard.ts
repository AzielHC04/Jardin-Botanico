import {inject} from '@angular/core';
import {CanActivateFn,Router} from '@angular/router';
import {AuthService} from '../services/auth.service';
export const sesionGuard:CanActivateFn=async()=>{
 const auth=inject(AuthService),router=inject(Router);
 return await auth.obtenerUsuarioActual()?true:router.createUrlTree(['/cuenta']);
};
