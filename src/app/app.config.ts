import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // No router scroll handling: opening or closing a fold only updates the #fragment and must
    // leave the reader where they are. Folds scroll themselves into view when needed.
    provideRouter(routes, withComponentInputBinding()),
  ],
};
