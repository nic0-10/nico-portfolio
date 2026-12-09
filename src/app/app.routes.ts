import { Routes } from '@angular/router';

const suffix = ' · Nico Remiendo';

export const routes: Routes = [
  {
    path: '',
    title: 'Nico Remiendo — Mission Control',
    loadComponent: () => import('./planets/bridge').then((m) => m.Bridge),
  },
  {
    path: 'planet/origin',
    title: 'Origin' + suffix,
    loadComponent: () => import('./planets/origin').then((m) => m.Origin),
  },
  {
    path: 'planet/otek',
    title: 'Otek-7' + suffix,
    loadComponent: () => import('./planets/otek').then((m) => m.Otek),
  },
  {
    path: 'planet/baguio',
    title: 'Baguio Prime' + suffix,
    loadComponent: () => import('./planets/baguio').then((m) => m.Baguio),
  },
  {
    path: 'planet/core',
    title: 'Angular Core' + suffix,
    loadComponent: () => import('./planets/core').then((m) => m.Core),
  },
  {
    path: 'planet/shipyard',
    title: 'Shipyard' + suffix,
    loadComponent: () => import('./planets/shipyard').then((m) => m.Shipyard),
  },
  {
    path: 'planet/comms',
    title: 'Comms Array' + suffix,
    loadComponent: () => import('./planets/comms').then((m) => m.Comms),
  },
  { path: '**', redirectTo: '' },
];
