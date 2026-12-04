import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  CartItem,
  FleetListing,
  FlightSearchPreset,
  Language,
  PageView,
  ThemeMode,
  UserProfile,
} from '../types/index.ts';

interface ToastState {
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  firebaseUser: User | null;
  dbUser: UserProfile | null;
  authLoading: boolean;
  stripeConfigured: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getAuthHeaders: () => Promise<Record<string, string>>;
  refreshUserProfile: () => Promise<void>;

  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;

  lang: Language;
  setLang: (lang: Language) => void;
  t: (typeof TRANSLATIONS)['en'];

  activeView: PageView;
  selectedAssetId: number | null;
  fleetDomainPreset: 'All' | 'Aircraft' | 'Boats';
  setFleetDomainPreset: (domain: 'All' | 'Aircraft' | 'Boats') => void;
  flightPreset: FlightSearchPreset;
  setFlightPreset: (preset: FlightSearchPreset) => void;
  navigate: (
    view: PageView,
    options?: { assetId?: number; domain?: 'All' | 'Aircraft' | 'Boats' },
  ) => void;

  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (listing: FleetListing, qty?: number) => void;
  updateCartQuantity: (listingId: number, qty: number) => void;
  removeFromCart: (listingId: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  wishlistIds: number[];
  toggleWishlist: (listingId: number) => Promise<void>;

  toast: ToastState | null;
  showToast: (message: string, tone?: 'info' | 'success' | 'error') => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEFAULT_FLIGHT_PRESET: FlightSearchPreset = {
  origin: 'Paris',
  destination: 'Dubai',
  departureDate: '2026-12-22',
  returnDate: '2026-12-30',
  passengers: 1,
  cabinClass: 'Economy',
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [stripeConfigured, setStripeConfigured] = useState(false);

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('ttm_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light';
  });

  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('ttm_lang');
      if (saved === 'en' || saved === 'fr' || saved === 'ar') return saved;
    }
    return 'en';
  });

  const [activeView, setActiveView] = useState<PageView>('home');
  const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);
  const [fleetDomainPreset, setFleetDomainPreset] = useState<'All' | 'Aircraft' | 'Boats'>('All');
  const [flightPreset, setFlightPreset] = useState<FlightSearchPreset>(DEFAULT_FLIGHT_PRESET);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem('ttm_fleet_cart');
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'info' | 'success' | 'error' = 'info') => {
      setToast({ message, tone });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.colorScheme = theme;
    window.localStorage.setItem('ttm_theme', theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem('ttm_lang', lang);
  }, [lang]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
  }, []);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('ttm_fleet_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const current = auth.currentUser;
    if (!current) return {};
    const idToken = await current.getIdToken();
    return { Authorization: `Bearer ${idToken}` };
  }, []);

  const syncUserAccount = useCallback(async (user: User | null) => {
    if (!user) {
      setDbUser(null);
      setWishlistIds([]);
      return;
    }
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/account/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          user: UserProfile;
          stripeConfigured: boolean;
        };
        setDbUser(data.user);
        setStripeConfigured(Boolean(data.stripeConfigured));
      }

      const dashRes = await fetch('/api/account/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (dashRes.ok) {
        const dash = (await dashRes.json()) as { wishlist: FleetListing[] };
        setWishlistIds((dash.wishlist || []).map((item) => item.id));
      }
    } catch (err) {
      console.error('Failed to sync account:', err);
    }
  }, []);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data: { stripeConfigured?: boolean }) => {
        setStripeConfigured(Boolean(data.stripeConfigured));
      })
      .catch(() => {});

    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await syncUserAccount(user);
      setAuthLoading(false);
    });
    return () => unsub();
  }, [syncUserAccount]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('stripe_session_id');
    const cancelled = params.get('payment_cancelled');

    if (cancelled) {
      showToast('Stripe payment was cancelled before completion.', 'info');
      window.history.replaceState({}, '', window.location.pathname);
    }

    if (sessionId && firebaseUser) {
      (async () => {
        try {
          const headers = await getAuthHeaders();
          const res = await fetch('/api/payments/verify-stripe-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...headers },
            body: JSON.stringify({ sessionId }),
          });
          const data = (await res.json()) as { verified?: boolean; ref?: string };
          if (data.verified) {
            showToast(`Payment verified by Stripe for ${data.ref || 'your transaction'}.`, 'success');
            setActiveView('account');
          } else {
            showToast('Payment is still awaiting confirmation from Stripe.', 'info');
          }
        } catch {
          showToast('Unable to verify Stripe session.', 'error');
        } finally {
          window.history.replaceState({}, '', window.location.pathname);
        }
      })();
    }
  }, [firebaseUser, getAuthHeaders, showToast]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      await syncUserAccount(result.user);
      showToast(`Signed in as ${result.user.email}`, 'success');
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled or failed.';
      showToast(msg, 'error');
    }
  }, [showToast, syncUserAccount]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setDbUser(null);
    setWishlistIds([]);
    if (activeView === 'admin') {
      setActiveView('home');
    }
    showToast('Signed out cleanly.', 'info');
  }, [activeView, showToast]);

  const refreshUserProfile = useCallback(async () => {
    await syncUserAccount(auth.currentUser);
  }, [syncUserAccount]);

  const navigate = useCallback(
    (
      view: PageView,
      options?: { assetId?: number; domain?: 'All' | 'Aircraft' | 'Boats' },
    ) => {
      setActiveView(view);
      if (options?.assetId !== undefined) {
        setSelectedAssetId(options.assetId);
      }
      if (options?.domain !== undefined) {
        setFleetDomainPreset(options.domain);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const addToCart = useCallback(
    (listing: FleetListing, qty = 1) => {
      if (listing.stock <= 0) {
        showToast('This aircraft or vessel is currently reserved.', 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.listing.id === listing.id);
        if (existing) {
          const nextQty = Math.min(listing.stock, existing.quantity + qty);
          return prev.map((i) =>
            i.listing.id === listing.id ? { ...i, quantity: nextQty } : i,
          );
        }
        return [...prev, { listing, quantity: Math.min(listing.stock, qty) }];
      });
      setCartOpen(true);
      showToast(`${listing.name} added to acquisition list.`, 'success');
    },
    [showToast],
  );

  const updateCartQuantity = useCallback((listingId: number, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.listing.id !== listingId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.listing.id === listingId
          ? { ...i, quantity: Math.min(i.listing.stock, qty) }
          : i,
      ),
    );
  }, []);

  const removeFromCart = useCallback((listingId: number) => {
    setCart((prev) => prev.filter((i) => i.listing.id !== listingId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (listingId: number) => {
      if (!auth.currentUser) {
        showToast('Please sign in to save aircraft or boats.', 'info');
        setActiveView('account');
        return;
      }
      try {
        const headers = await getAuthHeaders();
        const res = await fetch('/api/wishlist/toggle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...headers },
          body: JSON.stringify({ listingId }),
        });
        if (!res.ok) throw new Error('Failed');
        const data = (await res.json()) as { saved: boolean };
        setWishlistIds((prev) =>
          data.saved ? [...prev, listingId] : prev.filter((id) => id !== listingId),
        );
        showToast(
          data.saved ? 'Saved to your fleet shortlist.' : 'Removed from shortlist.',
          'success',
        );
      } catch {
        showToast('Unable to update saved fleet.', 'error');
      }
    },
    [getAuthHeaders, showToast],
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.listing.price * item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        firebaseUser,
        dbUser,
        authLoading,
        stripeConfigured,
        signInWithGoogle,
        logout,
        getAuthHeaders,
        refreshUserProfile,
        theme,
        setTheme,
        toggleTheme,
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        activeView,
        selectedAssetId,
        fleetDomainPreset,
        setFleetDomainPreset,
        flightPreset,
        setFlightPreset,
        navigate,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        wishlistIds,
        toggleWishlist,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
