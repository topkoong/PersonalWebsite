// Every address on the site. For each one: the page to show (Component), what to
// fetch first (loader), and what to do when its form is submitted (action).

import { SiteLayout } from './components/layout/SiteLayout.jsx';
import { deleteAt, sendTo, signOut, submitForm } from './data/actions.js';
import {
  authorOnly,
  loadAccount,
  loadEvent,
  loadEvents,
  loadHome,
  loadMember,
  loadOrganizer,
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
import { AccountPage } from './pages/AccountPage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { BlogPage } from './pages/BlogPage.jsx';
import { BlockPage } from './pages/BlockPage.jsx';
import { ErrorPage, NotFoundPage } from './pages/ErrorPage.jsx';
import { EventFormPage } from './pages/EventFormPage.jsx';
import { EventPage } from './pages/EventPage.jsx';
import { EventsPage } from './pages/EventsPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { OrganizerPage } from './pages/OrganizerPage.jsx';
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

// Where to go after saving: to the page of what was saved.
const toPost = post => `/blog/${post.id}`;
const toEvent = event => `/events/${event.id}`;
const toProject = project => `/projects/${project.id}`;

// What everyone can open, without an account.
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

// Writing, changing, hiding and deleting your own work. The ones without a Component are only
// buttons: they do something and then lead to another page, or stay on the same one.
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
  { path: 'blog/:id/visibility', action: sendTo('put', '/posts/:id/visibility') },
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
  { path: 'projects/:id/visibility', action: sendTo('put', '/projects/:id/visibility') },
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
  { path: 'events/:id/visibility', action: sendTo('put', '/events/:id/visibility') },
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
  { path: `${address}/:id/dismiss-reports`, action: deleteAt(`${api}/:id/reports`, '/organizer') },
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

// Below /account: your profile, your jobs and schools, and deleting your account.
const accountRoutes = [
  { index: true, Component: AccountPage, loader: signedInOnly(loadAccount) },
  {
    path: 'profile',
    Component: ProfileFormPage,
    loader: publisherOnly(loadOwnProfile),
    action: submitForm('put', '/profile', '/account'),
  },
  { path: 'delete-account', action: deleteAt('/account', '/') },
  ...['experience', 'education'].flatMap(list => [
    {
      path: `${list}/new`,
      element: <TimelineFormPage list={list} />,
      loader: publisherOnly(),
      action: submitForm('post', `/profile/${list}`, '/account'),
    },
    { path: `${list}/:id/delete`, action: deleteAt(`/profile/${list}/:id`, '/account') },
  ]),
];

/** All of them together, inside the layout with the header, menu and footer. */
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
          { path: 'organizer', Component: OrganizerPage, loader: organizerOnly(loadOrganizer) },
          { path: 'account', children: accountRoutes },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
];
