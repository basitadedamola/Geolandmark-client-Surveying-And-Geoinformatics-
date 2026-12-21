import { createBrowserRouter, createHashRouter, type RouteObject } from 'react-router';
import { DashboardLayout, RequireAuth } from './layouts/DashboardLayout';
import { FullscreenLayout, PublicLayout } from './layouts/PublicLayout';
import { isDesktop } from './lib/runtime';
import { AboutPage } from './pages/AboutPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { OverviewPage } from './pages/dashboard/OverviewPage';
import { ParcelEditorPage } from './pages/dashboard/ParcelEditorPage';
import { ParcelsPage } from './pages/dashboard/ParcelsPage';
import { ReviewPage } from './pages/dashboard/ReviewPage';
import { SettingsPage } from './pages/dashboard/SettingsPage';
import { UsersPage } from './pages/dashboard/UsersPage';
import { HomePage } from './pages/HomePage';
import { MapPage } from './pages/MapPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ParcelPage } from './pages/ParcelPage';
import { ServerSettingsPage } from './pages/ServerSettingsPage';
import { VerifyPage } from './pages/VerifyPage';

const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'verify', element: <VerifyPage /> },
      { path: 'verify/:planNumber', element: <VerifyPage /> },
      { path: 'parcels/:id', element: <ParcelPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'settings', element: <ServerSettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { element: <FullscreenLayout />, children: [{ path: 'map', element: <MapPage /> }] },
  { path: 'login', element: <LoginPage /> },
  { path: 'register', element: <RegisterPage /> },
  {
    path: 'dashboard',
    element: <RequireAuth />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <OverviewPage /> },
          { path: 'parcels', element: <ParcelsPage /> },
          { path: 'parcels/new', element: <ParcelEditorPage /> },
          { path: 'parcels/:id/edit', element: <ParcelEditorPage /> },
          { path: 'settings', element: <SettingsPage /> },
          {
            element: <RequireAuth adminOnly />,
            children: [
              { path: 'review', element: <ReviewPage /> },
              { path: 'users', element: <UsersPage /> },
            ],
          },
        ],
      },
    ],
  },
];

// The desktop app loads files from its bundle, where only hash URLs survive a reload.
export const router = isDesktop ? createHashRouter(routes) : createBrowserRouter(routes);
