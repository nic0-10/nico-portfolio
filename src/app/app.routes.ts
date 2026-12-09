import { Routes } from '@angular/router';

/**
 * Single page. Open folds live in the URL fragment (e.g. /#rxjs), managed through
 * Angular Router, so any proof can be shared as a link. Unknown paths fall back to the resume.
 */
export const routes: Routes = [
  { path: '', children: [] },
  { path: '**', redirectTo: '' },
];
