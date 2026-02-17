import { createContext, useContext, useState, ReactNode } from 'react';

interface DemoAuthContextType {
  isAuthenticated: boolean;
  ks: string | null;
  partnerId: string | null;
  login: (partnerId: string, adminSecret: string) => Promise<void>;
  logout: () => void;
}

const DemoAuthContext = createContext<DemoAuthContextType | undefined>(undefined);

export function DemoAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [partnerId, setPartnerId] = useState<string | null>(null);

  const login = async (partnerId: string, _adminSecret: string) => {
    // Demo mode - accept any credentials
    setPartnerId(partnerId || 'demo123');
    setIsAuthenticated(true);
    localStorage.setItem('kaltura_ks', 'demo_ks_token');
    localStorage.setItem('kaltura_partner_id', partnerId || 'demo123');
  };

  const logout = () => {
    localStorage.removeItem('kaltura_ks');
    localStorage.removeItem('kaltura_partner_id');
    setPartnerId(null);
    setIsAuthenticated(false);
  };

  return (
    <DemoAuthContext.Provider value={{ isAuthenticated, ks: 'demo_ks', partnerId, login, logout }}>
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth() {
  const context = useContext(DemoAuthContext);
  if (context === undefined) {
    throw new Error('useDemoAuth must be used within a DemoAuthProvider');
  }
  return context;
}
