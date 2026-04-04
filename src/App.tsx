import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import LoginPage from '@/pages/LoginPage';
import ProfileListPage from '@/pages/ProfileListPage';
import ProfileCreatePage from '@/pages/ProfileCreatePage';
import ProfileEditPage from '@/pages/ProfileEditPage';
import ProfileDetailPage from '@/pages/ProfileDetailPage';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuth();

  // Check if query params have ks and serviceUrl (authentication in progress)
  const urlParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.substring(1));
  const hasKsInUrl = urlParams.get('ks') || hashParams.get('ks');
  const hasServiceUrlInUrl = urlParams.get('serviceUrl') || hashParams.get('serviceUrl');
  const hasAuthParams = hasKsInUrl && hasServiceUrlInUrl;

  // Show loading state while checking authentication
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Only show login if not authenticated AND no auth params in URL
  // Render LoginPage inline to preserve the original URL
  if (!isAuthenticated && !hasAuthParams) {
    return <LoginPage />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/profiles" replace />} />
        <Route path="profiles" element={<ProfileListPage />} />
        <Route path="profiles/create" element={<ProfileCreatePage />} />
        <Route path="profiles/:id" element={<ProfileDetailPage />} />
        <Route path="profiles/:id/edit" element={<ProfileEditPage />} />
      </Route>

      {/* Wildcard route to handle any URL path (e.g., Kaltura attachment URLs) */}
      <Route
        path="*"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ProfileListPage />} />
        <Route path="profiles" element={<ProfileListPage />} />
        <Route path="profiles/create" element={<ProfileCreatePage />} />
        <Route path="profiles/:id" element={<ProfileDetailPage />} />
        <Route path="profiles/:id/edit" element={<ProfileEditPage />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
