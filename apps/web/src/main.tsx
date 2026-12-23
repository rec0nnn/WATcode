import { lazy, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthPage } from './pages/AuthPage.tsx';
import { Layout } from './pages/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LeaderboardPage } from './pages/LeaderboardPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { AllProblemsPage, CoursePage } from './pages/ProblemListPage.tsx';
import './styles.css';

// Pages with the code editor load on demand: Monaco is most of the app's weight, and the
// problem list doesn't need it.
const ProblemPage = lazy(() =>
  import('./pages/ProblemPage.tsx').then((m) => ({ default: m.ProblemPage })),
);
const PlaygroundPage = lazy(() =>
  import('./pages/PlaygroundPage.tsx').then((m) => ({ default: m.PlaygroundPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    // Problems change only on deploy, so there's no need to refetch them all the time.
    queries: { staleTime: 5 * 60_000, refetchOnWindowFocus: false, retry: 1 },
  },
});

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'courses/:course', element: <CoursePage /> },
      { path: 'problems', element: <AllProblemsPage /> },
      { path: 'leaderboard', element: <LeaderboardPage /> },
      { path: 'problems/:slug', element: <ProblemPage /> },
      { path: 'playground', element: <PlaygroundPage /> },
      { path: 'login', element: <AuthPage key="login" mode="login" /> },
      { path: 'register', element: <AuthPage key="register" mode="register" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

const root = document.getElementById('root');
if (!root) throw new Error('#root element missing from index.html');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
