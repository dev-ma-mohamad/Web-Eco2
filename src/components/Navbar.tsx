import { Globe, Menu, Moon, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { Language, PageView } from '../types/index.ts';

export function Navbar() {
  const {
    t,
    lang,
    setLang,
    theme,
    setTheme,
    toggleTheme,
    activeView,
    navigate,
    cartCount,
    setCartOpen,
    dbUser,
    firebaseUser,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: PageView; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'visas', label: t.nav.visas },
    { id: 'flights', label: t.nav.flights },
    { id: 'fleet', label: t.nav.fleet },
    ...(dbUser?.role === 'admin' ? [{ id: 'admin' as PageView, label: t.nav.admin }] : []),
  ];

  const handleNav = (id: PageView) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#081224]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display flex items-center gap-2.5 text-base font-bold tracking-tight text-[#0A192F] whitespace-nowrap shrink-0 dark:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0A192F] text-[#D4AF37] dark:bg-sky-500/20 dark:text-[#D4AF37]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L19 21l-7-4-7 4 7-19z" strokeLinejoin="round" />
            </svg>
          </span>
          <span>TRAVELTECH MARKET</span>
        </button>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7" aria-label="Main Navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#0A192F] dark:text-sky-300'
                    : 'text-slate-600 hover:text-[#0A192F] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-[#B48A3E] dark:bg-[#D4AF37]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Action Cluster */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Language Switcher */}
          <div className="hidden sm:flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-900">
            <Globe className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 me-1.5 shrink-0" />
            <select
              aria-label="Select language"
              value={lang}
              onChange={(e) => setLang(e.target.value as Language)}
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none dark:text-slate-200 cursor-pointer"
            >
              <option value="en" className="bg-white dark:bg-slate-900">EN</option>
              <option value="fr" className="bg-white dark:bg-slate-900">FR</option>
              <option value="ar" className="bg-white dark:bg-slate-900">AR</option>
            </select>
          </div>

          {/* Light / Dark Mode Switcher */}
          <div
            role="group"
            aria-label={t.theme.label}
            className="hidden md:inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900 shrink-0"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-white text-[#0A192F] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5 text-amber-500" />
              <span>{t.theme.light}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-[#D4AF37] text-[#081224] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>{t.theme.dark}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#0A192F] transition-colors md:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white shrink-0"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#D4AF37]" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={t.nav.cart}
            className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="font-mono-num inline-flex h-5 min-w-[20px] items-center justify-center rounded bg-[#0A192F] px-1.5 text-[11px] font-semibold text-white dark:bg-sky-500 dark:text-slate-950">
              {cartCount}
            </span>
          </button>

          {/* Primary Account / Sign In Action */}
          <button
            type="button"
            onClick={() => handleNav('account')}
            className="hidden sm:inline-flex h-9 items-center gap-2 rounded-lg bg-[#0A192F] px-4 text-xs font-semibold text-white hover:bg-[#132C50] transition-colors whitespace-nowrap shrink-0 dark:bg-[#D4AF37] dark:text-[#081224] dark:hover:bg-[#E2BE4C]"
          >
            <User className="h-3.5 w-3.5" />
            <span>
              {firebaseUser
                ? dbUser?.fullName?.split(' ')[0] || t.nav.account
                : t.nav.signIn}
            </span>
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle Menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-[#081224]">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                  activeView === item.id
                    ? 'bg-slate-100 text-[#0A192F] dark:bg-slate-800 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('account')}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#0A192F] px-4 py-2.5 text-sm font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
            >
              <User className="h-4 w-4" />
              <span>{firebaseUser ? t.nav.account : t.nav.signIn}</span>
            </button>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.theme.label}
              </span>
              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                    theme === 'light'
                      ? 'bg-white text-[#0A192F] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                  <span>{t.theme.light}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                    theme === 'dark'
                      ? 'bg-[#D4AF37] text-[#081224] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span>{t.theme.dark}</span>
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Language / Langue / اللغة
              </span>
              <div className="flex items-center gap-1">
                {(['en', 'fr', 'ar'] as Language[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold uppercase ${
                      lang === code
                        ? 'bg-[#0A192F] text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
