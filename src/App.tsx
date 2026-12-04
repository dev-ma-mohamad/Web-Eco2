import { AppProvider, useApp } from './context/AppContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { HomePage } from './components/HomePage.tsx';
import { VisaServicesPage } from './components/VisaServicesPage.tsx';
import { FlightBookingPage } from './components/FlightBookingPage.tsx';
import { FleetMarketPage } from './components/FleetMarketPage.tsx';
import { AssetDetailPage } from './components/AssetDetailPage.tsx';
import { CheckoutPage } from './components/CheckoutPage.tsx';
import { AccountPage } from './components/AccountPage.tsx';
import { AdminDashboardPage } from './components/AdminDashboardPage.tsx';

function MainShell() {
  const { activeView, toast } = useApp();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#060E1B] dark:text-slate-100">
      <Navbar />

      <main className="flex-1">
        {activeView === 'home' && <HomePage />}
        {activeView === 'visas' && <VisaServicesPage />}
        {activeView === 'flights' && <FlightBookingPage />}
        {activeView === 'fleet' && <FleetMarketPage />}
        {activeView === 'asset' && <AssetDetailPage />}
        {activeView === 'checkout' && <CheckoutPage />}
        {activeView === 'account' && <AccountPage />}
        {activeView === 'admin' && <AdminDashboardPage />}
      </main>

      <Footer />
      <CartDrawer />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 end-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-xs font-medium shadow-lg backdrop-blur-md ${
            toast.tone === 'error'
              ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200'
              : toast.tone === 'success'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                : 'border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
