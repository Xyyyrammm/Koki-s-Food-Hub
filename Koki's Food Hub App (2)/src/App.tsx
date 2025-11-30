import { useState, useEffect } from 'react';
import { LayoutDashboard, Package, FileText, TrendingUp, ShoppingCart } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { Inventory } from './components/Inventory';
import { Reports } from './components/Reports';
import { Forecast } from './components/Forecast';
import { PointOfSale } from './components/PointOfSale';
import { login, isLoggedIn, register } from './lib/api';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';

type TabType = 'dashboard' | 'inventory' | 'reports' | 'forecast' | 'pos';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authView, setAuthView] = useState<'login' | 'register'>('login');

  // Auto-login on app load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // If token exists, validate it with backend me endpoint
        if (isLoggedIn()) {
          try {
            const valid = await (await import('./lib/api')).validateToken();
            if (valid && (valid as any).success) {
              setIsAuthenticated(true);
              setIsLoading(false);
              return;
            }
            // token invalid - fall through to attempt admin auto-login
            console.warn('Stored token invalid or expired, attempting fallback auto-login');
          } catch (e) {
            console.warn('Token validation failed:', e);
          }
        }

        // Fallback: try to auto-login with default credentials (dev convenience)
        try {
          console.log('Attempting auto-login with default admin...');
          await login('admin', 'password');
          console.log('Auto-login successful');
          setIsAuthenticated(true);
        } catch (loginError) {
          console.warn('Auto-login failed, continuing without auth:', loginError);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    // Set a timeout to ensure loading eventually stops
    const timeout = setTimeout(() => {
      console.warn('Auth initialization timeout, forcing completion');
      setIsLoading(false);
    }, 5000);

    initializeAuth().finally(() => clearTimeout(timeout));
  }, []);

  const tabs = [
    { id: 'dashboard' as TabType, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory' as TabType, label: 'Inventory', icon: Package },
    { id: 'reports' as TabType, label: 'Reports', icon: FileText },
    { id: 'forecast' as TabType, label: 'Forecast', icon: TrendingUp },
    { id: 'pos' as TabType, label: 'Point of Sale', icon: ShoppingCart },
  ];

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-[calc(100vh-88px)]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Initializing...</p>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'inventory':
        return <Inventory />;
      case 'reports':
        return <Reports />;
      case 'forecast':
        return <Forecast />;
      case 'pos':
        return <PointOfSale />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <h1 className="text-orange-600">Koki's Food Hub</h1>
          <p className="text-gray-600 text-sm mt-1">Restaurant Management System</p>
        </div>
      </header>

      {/* If not authenticated, show login/register UI */}
      {!isLoading && !isAuthenticated ? (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            {authView === 'login' ? (
              <LoginForm
                onLogin={async (email, password) => {
                  const res = await login(email, password).then(() => ({ success: true })).catch((e) => ({ success: false, error: e.message }));
                  if (res.success) setIsAuthenticated(true);
                  return res;
                }}
                onSwitchToRegister={() => setAuthView('register')}
              />
            ) : (
              <RegisterForm
                onRegister={async (name, email, password) => {
                  const r = await register(name, email, password);
                  if (r.success) {
                    // after register, auto-login
                    try {
                      await login(email, password);
                      setIsAuthenticated(true);
                      return { success: true };
                    } catch (e: any) {
                      return { success: false, error: e.message };
                    }
                  }
                  return { success: false, error: r.message };
                }}
                onSwitchToLogin={() => setAuthView('login')}
              />
            )}
          </div>
        </div>
      ) : (
        <div className="flex">
        {/* Sidebar Navigation */}
        <nav className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-88px)] p-4">
          <div className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

          {/* Main Content */}
          <main className="flex-1 p-6">
            {renderContent()}
          </main>
        </div>
      )}
    </div>
  );
}
