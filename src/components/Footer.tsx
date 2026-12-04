import { Mail, MapPin, Moon, Phone, ShieldCheck, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export function Footer() {
  const { t, navigate, dbUser, theme, setTheme } = useApp();

  return (
    <footer className="border-t border-slate-200 bg-[#071326] text-slate-300 dark:border-slate-800 dark:bg-[#040A15]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">
              TRAVELTECH MARKET
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {t.footer.tagline}
            </p>
            <div className="mt-5 flex items-center gap-4 text-xs text-slate-400">
              <a
                href="#linkedin"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('home');
                }}
                className="hover:text-[#D4AF37] transition-colors"
              >
                LinkedIn
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="#x"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('home');
                }}
                className="hover:text-[#D4AF37] transition-colors"
              >
                X / Twitter
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="#instagram"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('home');
                }}
                className="hover:text-[#D4AF37] transition-colors"
              >
                Instagram
              </a>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
              {t.footer.servicesHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('visas')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  {t.nav.visas}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('flights')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  {t.nav.flights}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('fleet')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  {t.nav.fleet}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('account')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  {t.nav.account}
                </button>
              </li>
              {dbUser?.role === 'admin' && (
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="text-[#D4AF37] hover:text-white transition-colors"
                  >
                    {t.nav.admin}
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Global Desks */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
              {t.footer.officesHeading}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>Paris · 42 Avenue Montaigne, 75008</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>Dubai · DIFC Gate Village 08, Level 3</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sky-400" />
                <span className="font-mono-num">+44 20 7946 0821</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sky-400" />
                <span>concierge@traveltechmarket.com</span>
              </li>
            </ul>
          </div>

          {/* Regulatory Compliance */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
              {t.footer.complianceHeading}
            </h3>
            <div className="mt-4 flex items-start gap-2.5 text-xs leading-relaxed text-slate-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
              <p>{t.footer.complianceNote}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>{t.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <div
              role="group"
              aria-label={t.theme.label}
              className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900/90 p-0.5"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  theme === 'light'
                    ? 'bg-white text-[#0A192F]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                <span>{t.theme.light}</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'bg-[#D4AF37] text-[#081224]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>{t.theme.dark}</span>
              </button>
            </div>
            <span className="text-slate-500">English · Français · العربية</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
