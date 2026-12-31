import { createBrowserRouter, redirect } from 'react-router';
import { api } from './api.js';
import { Layout } from './components/Layout.jsx';
import { About } from './pages/About.jsx';
import { Blog } from './pages/Blog.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { EntryForm } from './pages/EntryForm.jsx';
import { ErrorPage, NotFound } from './pages/ErrorPage.jsx';
import { Home } from './pages/Home.jsx';
import { Post } from './pages/Post.jsx';
import { Profile } from './pages/Profile.jsx';
import { ProfileForm } from './pages/ProfileForm.jsx';
import { Profiles } from './pages/Profiles.jsx';
import { Project } from './pages/Project.jsx';
import { ProjectForm } from './pages/ProjectForm.jsx';
import { Projects } from './pages/Projects.jsx';
import { Resume } from './pages/Resume.jsx';
import { SignIn } from './pages/SignIn.jsx';
import { load, loadHome, loadSignedIn, remove, save, signOut } from './routeData.js';

const toPost = post => `/blog/${post._id}`;
const toProject = project => `/projects/${project._id}`;

// The post editor is large, so it is only downloaded when someone writes.
const postForm = async () => ({ Component: (await import('./pages/PostForm.jsx')).PostForm });

const pages = [
  { index: true, Component: Home, loader: loadHome },
  { path: 'about', Component: About },
  { path: 'resume', Component: Resume },
  { path: 'sign-in', Component: SignIn },
  { path: 'sign-out', action: signOut },

  { path: 'blog', Component: Blog, loader: load('/posts') },
  { path: 'blog/new', lazy: postForm, loader: loadSignedIn(), action: save('post', '/posts', toPost) },
  { path: 'blog/:id', Component: Post, loader: load('/posts/:id') },
  { path: 'blog/:id/edit', lazy: postForm, loader: loadSignedIn('/posts/:id'), action: save('put', '/posts/:id', toPost) },
  { path: 'blog/:id/delete', action: remove('/posts/:id', '/blog') },

  { path: 'projects', Component: Projects, loader: load('/projects') },
  { path: 'projects/new', Component: ProjectForm, loader: loadSignedIn(), action: save('post', '/projects', toProject) },
  { path: 'projects/:id', Component: Project, loader: load('/projects/:id') },
  { path: 'projects/:id/edit', Component: ProjectForm, loader: loadSignedIn('/projects/:id'), action: save('put', '/projects/:id', toProject) },
  { path: 'projects/:id/delete', action: remove('/projects/:id', '/projects') },

  { path: 'profiles', Component: Profiles, loader: load('/profiles') },
  { path: 'profiles/:handle', Component: Profile, loader: load('/profiles/:handle') },

  { path: 'dashboard', Component: Dashboard, loader: loadSignedIn('/profile') },
  { path: 'dashboard/profile', Component: ProfileForm, loader: loadSignedIn('/profile'), action: save('put', '/profile', '/dashboard') },
  { path: 'dashboard/experience/new', element: <EntryForm kind="experience" />, loader: loadSignedIn(), action: save('post', '/profile/experience', '/dashboard') },
  { path: 'dashboard/education/new', element: <EntryForm kind="education" />, loader: loadSignedIn(), action: save('post', '/profile/education', '/dashboard') },
  { path: 'dashboard/experience/:id/delete', action: remove('/profile/experience/:id', '/dashboard') },
  { path: 'dashboard/education/:id/delete', action: remove('/profile/education/:id', '/dashboard') },
  { path: 'dashboard/delete-account', action: remove('/profile', '/') },

  // Addresses from the 2018 site.
  { path: 'project/:id?', loader: ({ params }) => redirect(params.id ? `/projects/${params.id}` : '/projects') },
  { path: 'admin', loader: () => redirect('/dashboard') },

  { path: '*', Component: NotFound },
];

export const router = createBrowserRouter([
  {
    id: 'session',
    loader: () => api.get('/session'),
    Component: Layout,
    ErrorBoundary: ErrorPage,
    HydrateFallback: () => null,
    children: [{ ErrorBoundary: ErrorPage, children: pages }],
  },
]);
