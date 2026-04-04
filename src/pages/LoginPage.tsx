import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';
import Button from '@/components/ui/Button';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Load saved credentials from localStorage
  const [serverUrl, setServerUrl] = useState(() => {
    return localStorage.getItem('kaltura_saved_server_url') || 'https://www.kaltura.com';
  });
  const [ks, setKs] = useState(() => {
    return localStorage.getItem('kaltura_saved_ks') || '';
  });
  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem('kaltura_remember_me') === 'true';
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(ks, serverUrl);

      // Save credentials based on "Remember me" checkbox
      // Always save server URL (non-sensitive)
      localStorage.setItem('kaltura_saved_server_url', serverUrl);
      localStorage.setItem('kaltura_remember_me', rememberMe.toString());

      if (rememberMe) {
        // Save KS if "Remember me" is checked
        localStorage.setItem('kaltura_saved_ks', ks);
      } else {
        // Clear KS if "Remember me" is not checked
        localStorage.removeItem('kaltura_saved_ks');
      }

      // Navigate to the current path or default to /profiles if on /login
      const destination = location.pathname === '/login' ? '/profiles' : location.pathname;
      navigate(destination);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Kaltura Access Control Manager
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in with your Kaltura Session (KS)
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <FormInput
              label="Server URL"
              type="url"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
              required
              placeholder="https://www.kaltura.com"
            />

            <div>
              <label htmlFor="ks" className="block text-sm font-medium text-gray-700 mb-1">
                Kaltura Session (KS)
              </label>
              <textarea
                id="ks"
                value={ks}
                onChange={(e) => setKs(e.target.value)}
                required
                rows={4}
                placeholder="Enter your Kaltura Session (KS)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
              />
              <p className="mt-1 text-xs text-gray-500">
                Paste your Kaltura Session string here
              </p>
            </div>
          </div>

          <div className="flex items-center">
            <FormCheckbox
              label="Remember my credentials"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">{error}</h3>
                </div>
              </div>
            </div>
          )}

          <div>
            <Button
              type="submit"
              variant="primary"
              disabled={isLoading}
              className="w-full justify-center"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>
          </div>

          <div className="text-xs text-gray-500 text-center space-y-1">
            <p>Your Kaltura Session is used to authenticate API requests</p>
            <p>and is not transmitted to any third-party servers.</p>
            {rememberMe && (
              <p className="text-yellow-600 font-medium">
                ⚠️ KS will be stored in your browser's local storage
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
