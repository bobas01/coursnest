import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    providePrimeNG({
      theme: { preset: Aura },
      license: 'eyJpZCI6IjE4MDgwYmJmLTQ5YTgtNDU5ZS1hMmRlLTgwMDBmOTM5ZmQ4ZiIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3ODY5MDc4OTUsImV4cCI6MTgxODQ0Mzg5NX0.QkLvUjlCOd1c7f8jX02tuZ0ICaS_k7uquCs_Dz_lWaZNW1sIVPNg9Do-DU37mNkJXEmzTOm8BsekclkPmXN9Dg'
    })
  ]
};

