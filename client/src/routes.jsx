// Every address on the site. For each one: the page to show (Component), what to
// fetch first (loader), and what to do when its form is submitted (action).

import { SiteLayout } from './components/layout/SiteLayout.jsx';
import { deleteAt, signOut, submitForm } from './data/actions.js';
import {
  authorOnly,
  loadDashboard,
  loadEvent,
  loadEvents,
  loadHome,
  loadMember,
  loadOwnProfile,
  loadPost,
  loadPosts,
  loadProfile,
  loadProfiles,
  loadProject,
  loadProjects,
  loadSession,
  organizerOnly,
  publisherOnly,
  signedInOnly,
} from './data/loaders.js';
import { AboutPage } from './pages/AboutPage.jsx';
import { BlogPage } from './pages/BlogPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { BlockPage } from './pages/BlockPage.jsx';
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
import { ReportedPage, ReportPage } from './pages/ReportPage.jsx';
import { SignInPage } from './pages/SignInPage.jsx';
import { TakeDownPage } from './pages/TakeDownPage.jsx';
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
    loader: publisherOnly(),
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
    loader: publisherOnly(),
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
    loader: publisherOnly(),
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

// Reporting something, and for organizers: taking it down, and putting it back.
const moderationRoutes = [
  ['blog', '/posts', loadPost],
  ['projects', '/projects', loadProject],
  ['events', '/events', loadEvent],
].flatMap(([address, api, loader]) => [
  {
    path: `${address}/:id/report`,
    Component: ReportPage,
    loader: publisherOnly(loader),
    action: submitForm('post', `${api}/:id/reports`, `/${address}/:id/reported`),
  },
  { path: `${address}/:id/reported`, Component: ReportedPage },
  { path: `${address}/:id/dismiss-reports`, action: deleteAt(`${api}/:id/reports`, '/dashboard') },
  {
    path: `${address}/:id/take-down`,
    Component: TakeDownPage,
    loader: organizerOnly(loader),
    action: submitForm('put', `${api}/:id/removal`, `/${address}/:id`),
  },
  { path: `${address}/:id/put-back`, action: deleteAt(`${api}/:id/removal`, `/${address}/:id`) },
]);

// For organizers. Here, :id is the id of the user, because not everyone has a handle.
const memberRoutes = [
  {
    path: 'profiles/:id/block',
    Component: BlockPage,
    loader: organizerOnly(loadMember),
    action: submitForm('put', '/members/:id/block', '/profiles/:id'),
  },
  { path: 'profiles/:id/unblock', action: deleteAt('/members/:id/block', '/profiles/:id') },
];

const dashboardRoutes = [
  { index: true, Component: DashboardPage, loader: signedInOnly(loadDashboard) },
  {
    path: 'profile',
    Component: ProfileFormPage,
    loader: publisherOnly(loadOwnProfile),
    action: submitForm('put', '/profile', '/dashboard'),
  },
  { path: 'delete-account', action: deleteAt('/account', '/') },
  ...['experience', 'education'].flatMap(list => [
    {
      path: `${list}/new`,
      element: <TimelineFormPage list={list} />,
      loader: publisherOnly(),
      action: submitForm('post', `/profile/${list}`, '/dashboard'),
    },
    { path: `${list}/:id/delete`, action: deleteAt(`/profile/${list}/:id`, '/dashboard') },
  ]),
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
          ...moderationRoutes,
          ...memberRoutes,
          { path: 'dashboard', children: dashboardRoutes },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
];
