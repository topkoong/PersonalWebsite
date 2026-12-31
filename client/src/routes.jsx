// Every address on the site. For each one: the page to show (Component), what to
// fetch first (loader), and what to do when its form is submitted (action).
import { redirect } from 'react-router';
import { SiteLayout } from './components/layout/SiteLayout.jsx';
import { deleteAt, signOut, submitForm } from './data/actions.js';
import {
  authorOnly,
  loadEvent,
  loadEvents,
  loadHome,
  loadOwnProfile,
  loadPost,
  loadPosts,
  loadProfile,
  loadProfiles,
  loadProject,
  loadProjects,
  loadSession,
  signedInOnly,
} from './data/loaders.js';
import { AboutPage } from './pages/AboutPage.jsx';
import { BlogPage } from './pages/BlogPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ErrorPage, NotFoundPage } from './pages/ErrorPage.jsx';
import { EventFormPage } from './pages/EventFormPage.jsx';
import { EventPage } from './pages/EventPage.jsx';
import { EventsPage } from './pages/EventsPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { PeoplePage } from './pages/PeoplePage.jsx';
import { PostPage } from './pages/PostPage.jsx';
import { ProfileFormPage } from './pages/ProfileFormPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { ProjectFormPage } from './pages/ProjectFormPage.jsx';
import { ProjectPage } from './pages/ProjectPage.jsx';
import { ProjectsPage } from './pages/ProjectsPage.jsx';
import { SignInPage } from './pages/SignInPage.jsx';
import { TimelineFormPage } from './pages/TimelineFormPage.jsx';

// The post editor is large, so it is only downloaded when someone writes.
const lazyPostForm = async () => ({ Component: (await import('./pages/PostFormPage.jsx')).PostFormPage });

const toPost = post => `/blog/${post.id}`;
const toEvent = event => `/events/${event.id}`;
const toProject = project => `/projects/${project.id}`;

const publicRoutes = [
  { index: true, Component: HomePage, loader: loadHome },
  { path: 'about', Component: AboutPage },
  { path: 'blog', Component: BlogPage, loader: loadPosts },
  { path: 'blog/:id', Component: PostPage, loader: loadPost },
  { path: 'projects', Component: ProjectsPage, loader: loadProjects },
  { path: 'projects/:id', Component: ProjectPage, loader: loadProject },
  { path: 'events', Component: EventsPage, loader: loadEvents },
  { path: 'events/:id', Component: EventPage, loader: loadEvent },
  { path: 'profiles', Component: PeoplePage, loader: loadProfiles },
  { path: 'profiles/:handle', Component: ProfilePage, loader: loadProfile },
  { path: 'sign-in', Component: SignInPage },
  { path: 'sign-out', action: signOut },
];

const publishingRoutes = [
  {
    path: 'blog/new',
    lazy: lazyPostForm,
    loader: signedInOnly(),
    action: submitForm('post', '/posts', toPost),
  },
  {
    path: 'blog/:id/edit',
    lazy: lazyPostForm,
    loader: authorOnly(loadPost),
    action: submitForm('put', '/posts/:id', toPost),
  },
  { path: 'blog/:id/delete', action: deleteAt('/posts/:id', '/blog') },
  {
    path: 'projects/new',
    Component: ProjectFormPage,
    loader: signedInOnly(),
    action: submitForm('post', '/projects', toProject),
  },
  {
    path: 'projects/:id/edit',
    Component: ProjectFormPage,
    loader: authorOnly(loadProject),
    action: submitForm('put', '/projects/:id', toProject),
  },
  { path: 'projects/:id/delete', action: deleteAt('/projects/:id', '/projects') },
  {
    path: 'events/new',
    Component: EventFormPage,
    loader: signedInOnly(),
    action: submitForm('post', '/events', toEvent),
  },
  {
    path: 'events/:id/edit',
    Component: EventFormPage,
    loader: authorOnly(loadEvent),
    action: submitForm('put', '/events/:id', toEvent),
  },
  { path: 'events/:id/delete', action: deleteAt('/events/:id', '/events') },
];

const dashboardRoutes = [
  { index: true, Component: DashboardPage, loader: signedInOnly(loadOwnProfile) },
  {
    path: 'profile',
    Component: ProfileFormPage,
    loader: signedInOnly(loadOwnProfile),
    action: submitForm('put', '/profile', '/dashboard'),
  },
  { path: 'delete-account', action: deleteAt('/account', '/') },
  ...['experience', 'education'].flatMap(list => [
    {
      path: `${list}/new`,
      element: <TimelineFormPage list={list} />,
      loader: signedInOnly(),
      action: submitForm('post', `/profile/${list}`, '/dashboard'),
    },
    { path: `${list}/:id/delete`, action: deleteAt(`/profile/${list}/:id`, '/dashboard') },
  ]),
];

// Addresses from the 2018 site, for links that still point to them.
const oldRoutes = [
  {
    path: 'project/:id?',
    loader: ({ params }) => redirect(params.id ? `/projects/${params.id}` : '/projects'),
  },
  { path: 'resume', loader: () => redirect('/about') },
  { path: 'admin', loader: () => redirect('/dashboard') },
];

export const routes = [
  {
    id: 'session', // useSession() finds the session by this name
    loader: loadSession,
    Component: SiteLayout,
    ErrorBoundary: ErrorPage,
    HydrateFallback: () => null,
    children: [
      {
        // A page that fails shows ErrorPage inside the layout, so the menu still works.
        ErrorBoundary: ErrorPage,
        children: [
          ...publicRoutes,
          ...publishingRoutes,
          { path: 'dashboard', children: dashboardRoutes },
          ...oldRoutes,
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
];
