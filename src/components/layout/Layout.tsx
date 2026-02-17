import { Outlet, Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function Layout() {
  const { logout, partnerId } = useAuth();
  const [showLogoutMenu, setShowLogoutMenu] = useState(false);

  const handleLogout = () => {
    logout();
  };

  const handleLogoutAndForget = () => {
    // Clear saved credentials
    localStorage.removeItem('kaltura_saved_server_url');
    localStorage.removeItem('kaltura_saved_ks');
    localStorage.removeItem('kaltura_remember_me');
    logout();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - KMC Style */}
      <header className="bg-primary-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center">
              <Link to="/profiles" className="flex items-center">
                <h1 className="text-lg font-semibold text-white">
                  Kaltura Access Control Manager
                </h1>
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-white/90">Partner: {partnerId}</span>

              {/* Logout Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowLogoutMenu(!showLogoutMenu)}
                  className="text-sm text-white/90 hover:text-white transition-colors px-3 py-1.5 rounded-kmc hover:bg-white/10"
                >
                  Logout ▾
                </button>

                {showLogoutMenu && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowLogoutMenu(false)}
                    />

                    {/* Menu */}
                    <div className="absolute right-0 mt-2 w-56 rounded-kmc shadow-kmc-md bg-white border border-gray-200 z-20">
                      <div className="py-1">
                        <button
                          onClick={handleLogout}
                          className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          Logout
                        </button>
                        <button
                          onClick={handleLogoutAndForget}
                          className="block w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-200"
                        >
                          Logout & Forget Credentials
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-xs text-gray-600">
            © {new Date().getFullYear()} Kaltura Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
