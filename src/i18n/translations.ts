import type { Language } from '../types/index.ts';

export const TRANSLATIONS: Record<
  Language,
  {
    brand: string;
    theme: {
      label: string;
      light: string;
      dark: string;
    };
    nav: {
      home: string;
      visas: string;
      flights: string;
      fleet: string;
      admin: string;
      account: string;
      signIn: string;
      cart: string;
    };
    hero: {
      kicker: string;
      headline: string;
      subheadline: string;
      ctaFleet: string;
      ctaVisas: string;
      flightWidgetTitle: string;
      from: string;
      to: string;
      depart: string;
      returnLabel: string;
      passengers: string;
      cabin: string;
      searchFlights: string;
    };
    sections: {
      visaTitle: string;
      visaSubtitle: string;
      exploreVisas: string;
      fleetTitle: string;
      fleetSubtitle: string;
      browseAllFleet: string;
      offersTitle: string;
      offersSubtitle: string;
      destinationsTitle: string;
      destinationsSubtitle: string;
      testimonialsTitle: string;
      newsletterTitle: string;
      newsletterSubtitle: string;
      newsletterPlaceholder: string;
      subscribe: string;
      subscribedSuccess: string;
    };
    visas: {
      title: string;
      subtitle: string;
      authorityBanner: string;
      allCountries: string;
      allRegions: string;
      allTypes: string;
      searchCountry: string;
      applyNow: string;
      trackTitle: string;
      trackPlaceholder: string;
      trackButton: string;
      processing: string;
      serviceFee: string;
      govFee: string;
      validity: string;
      requiredDocs: string;
      eligibility: string;
      submitApplication: string;
      uploadDocs: string;
    };
    flights: {
      title: string;
      subtitle: string;
      demoBanner: string;
      direct: string;
      stop: string;
      stops: string;
      selectFlight: string;
      passengerDetails: string;
      confirmReservation: string;
      perPassenger: string;
      totalFare: string;
      backToResults: string;
    };
    store: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      allDomains: string;
      aircraftDomain: string;
      boatsDomain: string;
      allCategories: string;
      allManufacturers: string;
      maxPrice: string;
      inStockOnly: string;
      sortBy: string;
      sortPopular: string;
      sortPriceAsc: string;
      sortPriceDesc: string;
      sortRating: string;
      sortNewest: string;
      addToCart: string;
      viewDetails: string;
      outOfStock: string;
      available: string;
      resultsCount: string;
      resetFilters: string;
    };
    checkout: {
      title: string;
      cartTitle: string;
      emptyCart: string;
      subtotal: string;
      discount: string;
      shipping: string;
      free: string;
      total: string;
      proceedCheckout: string;
      shippingDetails: string;
      paymentMethod: string;
      applyCode: string;
      placeOrder: string;
      stripeLabel: string;
      stripeUnavailable: string;
      codLabel: string;
      invoiceLabel: string;
    };
    account: {
      signInHeading: string;
      signInSub: string;
      googleSignIn: string;
      signOut: string;
      profileTab: string;
      ordersTab: string;
      visasTab: string;
      flightsTab: string;
      wishlistTab: string;
      transactionsTab: string;
      saveProfile: string;
    };
    footer: {
      tagline: string;
      servicesHeading: string;
      officesHeading: string;
      complianceHeading: string;
      complianceNote: string;
      copyright: string;
    };
  }
> = {
  en: {
    brand: 'TRAVELTECH MARKET',
    theme: {
      label: 'Appearance',
      light: 'Light',
      dark: 'Dark',
    },
    nav: {
      home: 'Home',
      visas: 'Visas',
      flights: 'Flights',
      fleet: 'Planes & Boats',
      admin: 'Admin',
      account: 'Account',
      signIn: 'Sign In',
      cart: 'Acquisition',
    },
    hero: {
      kicker: 'International Mobility · Aviation & Maritime Brokerage',
      headline: 'Your Journey. Your Fleet. One Platform.',
      subheadline:
        'Coordinate consular visa preparation, search international commercial flights, and acquire logbook-verified private aircraft, regional airliners, motor yachts, and sailing catamarans.',
      ctaFleet: 'Explore Planes & Boats',
      ctaVisas: 'Browse Visa Services',
      flightWidgetTitle: 'Flight Schedule Search',
      from: 'Origin City',
      to: 'Destination',
      depart: 'Departure',
      returnLabel: 'Return (Optional)',
      passengers: 'Passengers',
      cabin: 'Cabin Class',
      searchFlights: 'Search Flights',
    },
    sections: {
      visaTitle: 'Global Visa Assistance',
      visaSubtitle:
        'Structured document checklists, embassy appointment readiness, and end-to-end application tracking.',
      exploreVisas: 'View All Visa Services',
      fleetTitle: 'Featured Aircraft & Maritime Vessels',
      fleetSubtitle:
        'Inspection-ready business jets, commercial turboprops, ocean motor yachts, and solar catamarans.',
      browseAllFleet: 'Browse All 47 Planes & Boats',
      offersTitle: 'Brokerage Incentives & Rebates',
      offersSubtitle: 'Verified commission codes applicable at vessel or aircraft acquisition checkout.',
      destinationsTitle: 'Priority Aviation & Marina Corridors',
      destinationsSubtitle: 'Launch a flight search or review visa entry rules in one click.',
      testimonialsTitle: 'Trusted by Operators & Fleet Owners',
      newsletterTitle: 'Aviation, Maritime & Mobility Dispatch',
      newsletterSubtitle:
        'Receive consular updates, seasonal airfare briefings, and off-market jet and yacht listings.',
      newsletterPlaceholder: 'Enter your business or personal email',
      subscribe: 'Subscribe',
      subscribedSuccess: 'You are subscribed to TRAVELTECH MARKET updates.',
    },
    visas: {
      title: 'International Visa Services',
      subtitle:
        'Prepare accurate Tourist, Business, Student, and Transit application files with transparent fees.',
      authorityBanner:
        'Important Notice: TRAVELTECH MARKET provides independent visa preparation and administrative support. All visa approvals, entry conditions, and refusals are decided exclusively by the relevant sovereign government authorities and embassies.',
      allCountries: 'All Destinations',
      allRegions: 'All Regions',
      allTypes: 'All Visa Types',
      searchCountry: 'Search destination country...',
      applyNow: 'Start Application',
      trackTitle: 'Track Visa Application',
      trackPlaceholder: 'Reference code (e.g. TTM-VISA-ABC123)',
      trackButton: 'Track Status',
      processing: 'Estimated Processing',
      serviceFee: 'Service Fee',
      govFee: 'Consular / Gov Fee',
      validity: 'Validity',
      requiredDocs: 'Required Documents',
      eligibility: 'Eligibility & Authority Note',
      submitApplication: 'Submit Visa File',
      uploadDocs: 'Upload Supporting Documents (PDF, JPG, PNG · max 5MB)',
    },
    flights: {
      title: 'International Flight Search & Reservations',
      subtitle: 'Compare routes, cabin tiers, and baggage allowances across global carriers.',
      demoBanner:
        'Demo Mode Active: Live airline GDS credentials are not connected. Displayed flight schedules and reference fares are clearly labeled demo quotes, and submitted reservations are logged as demo requests rather than live issued tickets.',
      direct: 'Nonstop',
      stop: '1 Stop',
      stops: 'Stops',
      selectFlight: 'Select Flight',
      passengerDetails: 'Passenger Manifest',
      confirmReservation: 'Submit Reservation Request',
      perPassenger: 'per passenger',
      totalFare: 'Total Reference Fare',
      backToResults: 'Back to Results',
    },
    store: {
      title: 'Aircraft & Boats Marketplace',
      subtitle:
        'Compare 47 verified planes and vessels across Gulfstream, Bombardier, Airbus, Boeing, Embraer, Azimut, Benetti, Sunseeker, Riva, and Lagoon.',
      searchPlaceholder: 'Search by aircraft, yacht, manufacturer, or engine...',
      allDomains: 'All Planes & Boats',
      aircraftDomain: 'Aircraft (Planes)',
      boatsDomain: 'Boats & Yachts',
      allCategories: 'All Categories',
      allManufacturers: 'All Builders',
      maxPrice: 'Max Valuation',
      inStockOnly: 'Immediate Delivery Only',
      sortBy: 'Sort by',
      sortPopular: 'Most Requested',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortRating: 'Top Surveyed',
      sortNewest: 'Newest Build Year',
      addToCart: 'Add to Acquisition',
      viewDetails: 'Specs & Dossier',
      outOfStock: 'Reserved / Sold',
      available: 'Ready for Delivery',
      resultsCount: 'aircraft & vessels matching filters',
      resetFilters: 'Reset Filters',
    },
    checkout: {
      title: 'Escrow & Acquisition Checkout',
      cartTitle: 'Acquisition List',
      emptyCart: 'No aircraft or boats selected yet.',
      subtotal: 'Valuation Subtotal',
      discount: 'Brokerage Rebate',
      shipping: 'Ferry & Positioning',
      free: 'Coordinated via Desk',
      total: 'Total Settlement',
      proceedCheckout: 'Proceed to Settlement',
      shippingDetails: 'Delivery Airport / Home Port & Buyer Details',
      paymentMethod: 'Authorized Settlement Method',
      applyCode: 'Apply Code',
      placeOrder: 'Submit Acquisition Order',
      stripeLabel: 'Pay Deposit / Settlement via Stripe Checkout',
      stripeUnavailable: 'Stripe live keys are not configured on this server yet.',
      codLabel: 'Settlement Upon Handover & Pre-Buy Inspection',
      invoiceLabel: 'Aviation / Maritime Escrow Wire Invoice',
    },
    account: {
      signInHeading: 'Access Your TRAVELTECH Account',
      signInSub:
        'Sign in securely with your Google account to manage visa files, flight reservations, aircraft/boat acquisitions, and saved fleet.',
      googleSignIn: 'Continue with Google',
      signOut: 'Sign Out',
      profileTab: 'Profile',
      ordersTab: 'Acquisitions',
      visasTab: 'Visa Applications',
      flightsTab: 'Flight Bookings',
      wishlistTab: 'Saved Fleet',
      transactionsTab: 'Transactions',
      saveProfile: 'Save Profile',
    },
    footer: {
      tagline:
        'Integrated international visa mobility, commercial flights, and verified aircraft & maritime brokerage.',
      servicesHeading: 'Platform',
      officesHeading: 'Global Desks',
      complianceHeading: 'Regulatory & Compliance',
      complianceNote:
        'Visa decisions rest solely with sovereign government embassies. Aircraft and vessel transfers are subject to formal survey, registry clearance, and escrow verification.',
      copyright: '© 2026 TRAVELTECH MARKET. All rights reserved.',
    },
  },
  fr: {
    brand: 'TRAVELTECH MARKET',
    theme: {
      label: 'Thème',
      light: 'Clair',
      dark: 'Sombre',
    },
    nav: {
      home: 'Accueil',
      visas: 'Visas',
      flights: 'Vols',
      fleet: 'Avions & Bateaux',
      admin: 'Admin',
      account: 'Compte',
      signIn: 'Connexion',
      cart: 'Dossier',
    },
    hero: {
      kicker: 'Mobilité Internationale · Courtage Aviation & Maritime',
      headline: 'Votre Voyage. Votre Flotte. Une Plateforme.',
      subheadline:
        'Préparez vos dossiers de visa, comparez les vols commerciaux internationaux et acquérez des avions privés, avions régionaux, yachts à moteur et catamarans certifiés.',
      ctaFleet: 'Explorer Avions & Bateaux',
      ctaVisas: 'Services de Visa',
      flightWidgetTitle: 'Recherche de Vols',
      from: 'Ville de départ',
      to: 'Destination',
      depart: 'Départ',
      returnLabel: 'Retour (Optionnel)',
      passengers: 'Passagers',
      cabin: 'Classe',
      searchFlights: 'Rechercher',
    },
    sections: {
      visaTitle: 'Assistance Visa Internationale',
      visaSubtitle:
        'Listes de pièces justificatives vérifiées, préparation consulaire et suivi complet de dossier.',
      exploreVisas: 'Tous les Services Visa',
      fleetTitle: 'Sélection Avions & Navires',
      fleetSubtitle:
        'Jets d’affaires, turbopropulseurs commerciaux, yachts océaniques et catamarans prêts à l’inspection.',
      browseAllFleet: 'Voir les 47 Avions & Bateaux',
      offersTitle: 'Remises & Avantages Courtage',
      offersSubtitle: 'Codes vérifiés applicables directement lors du règlement de votre acquisition.',
      destinationsTitle: 'Corridors Aériens & Ports Maritimes',
      destinationsSubtitle: 'Lancez une recherche de vol ou consultez les exigences d’entrée.',
      testimonialsTitle: 'La Confiance des Armateurs & Opérateurs',
      newsletterTitle: 'Bulletin Aviation, Maritime & Mobilité',
      newsletterSubtitle:
        'Recevez nos notes consulaires, tendances aériennes et nouvelles unités aéronautiques et nautiques.',
      newsletterPlaceholder: 'Votre adresse e-mail professionnelle ou personnelle',
      subscribe: 'S’abonner',
      subscribedSuccess: 'Inscription confirmée aux actualités TRAVELTECH MARKET.',
    },
    visas: {
      title: 'Services de Demande de Visa',
      subtitle:
        'Dossiers Tourisme, Affaires, Études et Transit avec frais transparents et pièces requises.',
      authorityBanner:
        'Mention Légale : TRAVELTECH MARKET fournit un accompagnement administratif et documentaire. Les décisions d’accord ou de refus de visa relèvent exclusivement des autorités gouvernementales et consulaires compétentes.',
      allCountries: 'Toutes Destinations',
      allRegions: 'Toutes Régions',
      allTypes: 'Tous Types',
      searchCountry: 'Rechercher un pays...',
      applyNow: 'Déposer un Dossier',
      trackTitle: 'Suivi de Dossier Visa',
      trackPlaceholder: 'Code de référence (ex: TTM-VISA-ABC123)',
      trackButton: 'Vérifier le Statut',
      processing: 'Délai Estimé',
      serviceFee: 'Frais de Service',
      govFee: 'Frais Consulaires',
      validity: 'Validité',
      requiredDocs: 'Documents Requis',
      eligibility: 'Éligibilité & Autorité',
      submitApplication: 'Soumettre le Dossier',
      uploadDocs: 'Téléverser les Pièces (PDF, JPG, PNG · max 5 Mo)',
    },
    flights: {
      title: 'Recherche et Réservation de Vols',
      subtitle: 'Comparez horaires, classes cabine et franchises bagages.',
      demoBanner:
        'Mode Démo Actif : Aucune clé GDS aérienne en direct n’est configurée. Les horaires et tarifs affichés sont des données de démonstration clairement identifiées ; les réservations sont enregistrées comme demandes de démonstration.',
      direct: 'Direct',
      stop: '1 Escale',
      stops: 'Escales',
      selectFlight: 'Choisir ce Vol',
      passengerDetails: 'Informations Passagers',
      confirmReservation: 'Enregistrer la Demande',
      perPassenger: 'par passager',
      totalFare: 'Tarif Total Indicatif',
      backToResults: 'Retour aux Résultats',
    },
    store: {
      title: 'Marché Avions & Bateaux',
      subtitle:
        'Comparez 47 appareils et navires vérifiés : Gulfstream, Bombardier, Airbus, Boeing, Embraer, Azimut, Benetti, Sunseeker, Riva et Lagoon.',
      searchPlaceholder: 'Rechercher par avion, yacht, constructeur ou motorisation...',
      allDomains: 'Tous Avions & Bateaux',
      aircraftDomain: 'Avions (Aviation)',
      boatsDomain: 'Bateaux & Yachts',
      allCategories: 'Toutes Catégories',
      allManufacturers: 'Tous Constructeurs',
      maxPrice: 'Budget Max',
      inStockOnly: 'Disponibles Immédiatement',
      sortBy: 'Trier par',
      sortPopular: 'Popularité',
      sortPriceAsc: 'Prix Croissant',
      sortPriceDesc: 'Prix Décroissant',
      sortRating: 'Mieux Notés',
      sortNewest: 'Année Récente',
      addToCart: 'Ajouter au Dossier',
      viewDetails: 'Fiche Technique',
      outOfStock: 'Réservé / Vendu',
      available: 'Prêt à Livrer',
      resultsCount: 'unités trouvées',
      resetFilters: 'Réinitialiser',
    },
    checkout: {
      title: 'Règlement & Séquestre Acquisition',
      cartTitle: 'Sélection Flotte',
      emptyCart: 'Aucun avion ou bateau sélectionné actuellement.',
      subtotal: 'Sous-total Valorisation',
      discount: 'Remise Courtage',
      shipping: 'Convoyage & Livraison',
      free: 'Coordonné par notre Bureau',
      total: 'Total à Régler',
      proceedCheckout: 'Passer au Règlement',
      shippingDetails: 'Aéroport / Port de Livraison & Acquéreur',
      paymentMethod: 'Mode de Règlement Autorisé',
      applyCode: 'Appliquer',
      placeOrder: 'Soumettre l’Ordre d’Acquisition',
      stripeLabel: 'Règlement par Carte via Stripe Checkout',
      stripeUnavailable: 'Les clés Stripe ne sont pas encore configurées sur le serveur.',
      codLabel: 'Règlement à la Réception après Inspection Pré-Achat',
      invoiceLabel: 'Facture Proforma Séquestre / Virement Bancaire',
    },
    account: {
      signInHeading: 'Accéder à Votre Espace Client',
      signInSub:
        'Connectez-vous via Google pour suivre vos visas, vols, acquisitions d’avions ou bateaux et favoris.',
      googleSignIn: 'Continuer avec Google',
      signOut: 'Déconnexion',
      profileTab: 'Profil',
      ordersTab: 'Acquisitions',
      visasTab: 'Demandes Visa',
      flightsTab: 'Réservations Vol',
      wishlistTab: 'Flotte Sauvegardée',
      transactionsTab: 'Transactions',
      saveProfile: 'Enregistrer',
    },
    footer: {
      tagline:
        'Mobilité internationale, vols commerciaux et courtage d’avions et navires vérifiés sur une seule plateforme.',
      servicesHeading: 'Navigation',
      officesHeading: 'Bureaux Internationaux',
      complianceHeading: 'Conformité & Sécurité',
      complianceNote:
        'Seules les ambassades délivrent les visas. Les cessions d’aéronefs et navires sont soumises à expertise technique et séquestre.',
      copyright: '© 2026 TRAVELTECH MARKET. Tous droits réservés.',
    },
  },
  ar: {
    brand: 'TRAVELTECH MARKET',
    theme: {
      label: 'المظهر',
      light: 'فاتح',
      dark: 'داكن',
    },
    nav: {
      home: 'الرئيسية',
      visas: 'التأشيرات',
      flights: 'الطيران',
      fleet: 'الطائرات والقوارب',
      admin: 'الإدارة',
      account: 'حسابي',
      signIn: 'تسجيل الدخول',
      cart: 'المختارات',
    },
    hero: {
      kicker: 'خدمات السفر الدولية · سوق الطائرات والقوارب',
      headline: 'رحلتك. أسطولك. منصة واحدة.',
      subheadline:
        'ننسق طلبات التأشيرات بدقة، ونبحث في رحلات الطيران الدولية، ونوفر سوقاً متكاملاً لبيع الطائرات الخاصة والتجارية واليخوت والقوارب المعتمدة.',
      ctaFleet: 'استكشف الطائرات والقوارب',
      ctaVisas: 'استكشف خدمات التأشيرات',
      flightWidgetTitle: 'البحث عن رحلات الطيران',
      from: 'مدينة المغادرة',
      to: 'الوجهة',
      depart: 'تاريخ الذهاب',
      returnLabel: 'العودة (اختياري)',
      passengers: 'المسافرون',
      cabin: 'درجة السفر',
      searchFlights: 'بحث عن الرحلات',
    },
    sections: {
      visaTitle: 'المساعدة في طلبات التأشيرة',
      visaSubtitle:
        'قوائم مستندات واضحة، مواعيد السفارات، ولوحة متابعة دقيقة لكل مرحلة من ملفك.',
      exploreVisas: 'جميع خدمات التأشيرات',
      fleetTitle: 'طائرات ويخوت مختارة للبيع',
      fleetSubtitle:
        'طائرات رجال الأعمال، الطائرات الإقليمية، اليخوت الفاخرة، والكاتاماران الجاهزة للمعاينة والتسليم.',
      browseAllFleet: 'تصفح جميع الطائرات والقوارب (47)',
      offersTitle: 'حوافز وعروض الوساطة',
      offersSubtitle: 'أكواد خصم معتمدة قابلة للتطبيق عند إتمام طلب الشراء.',
      destinationsTitle: 'الممرات الجوية والموانئ الدولية',
      destinationsSubtitle: 'ابدأ البحث عن رحلتك أو راجع متطلبات التأشيرة بنقرة واحدة.',
      testimonialsTitle: 'ثقة الملاك ومشغلي الأساطيل',
      newsletterTitle: 'النشرة البريدية للطيران والملاحة والسفر',
      newsletterSubtitle: 'احصل على تحديثات التأشيرات وأسعار التذاكر وأحدث الطائرات واليخوت المعروضة.',
      newsletterPlaceholder: 'أدخل بريدك الإلكتروني',
      subscribe: 'اشتراك',
      subscribedSuccess: 'تم اشتراكك بنجاح في نشرة TRAVELTECH MARKET.',
    },
    visas: {
      title: 'خدمات التأشيرات الدولية',
      subtitle:
        'مساعدة متكاملة لتأشيرات السياحة والأعمال والدراسة والعبور برسوم واضحة ومحددة.',
      authorityBanner:
        'تنويه هام: تقدم TRAVELTECH MARKET خدمات تجهيز الملفات والدعم الإداري فقط. تخضع قرارات قبول أو رفض التأشيرة حصرياً للسلطات الحكومية والسفارات المعنية.',
      allCountries: 'جميع الدول',
      allRegions: 'جميع المناطق',
      allTypes: 'جميع أنواع التأشيرات',
      searchCountry: 'ابحث عن دولة الوجهة...',
      applyNow: 'تقديم طلب',
      trackTitle: 'تتبع حالة التأشيرة',
      trackPlaceholder: 'رقم المرجع (مثال: TTM-VISA-ABC123)',
      trackButton: 'تتبع الطلب',
      processing: 'مدة المعالجة المقدرة',
      serviceFee: 'رسوم الخدمة',
      govFee: 'الرسوم الحكومية',
      validity: 'الصلاحية',
      requiredDocs: 'المستندات المطلوبة',
      eligibility: 'شروط الأهلية والتنويه',
      submitApplication: 'إرسال ملف التأشيرة',
      uploadDocs: 'إرفاق المستندات (PDF, JPG, PNG · بحد أقصى 5 ميجابايت)',
    },
    flights: {
      title: 'البحث وحجز تذاكر الطيران',
      subtitle: 'قارن مواعيد الرحلات ودرجات السفر وأوزان الأمتعة عبر شركات الطيران.',
      demoBanner:
        'وضع العرض التجريبي: مفاتيح الربط الحي مع أنظمة الطيران غير مفعلة حالياً. الأسعار والجداول المعروضة هي بيانات تجريبية توضيحية فقط، ولا تعد تذاكر طيران رسمية مصدرة.',
      direct: 'مباشر',
      stop: 'توقف واحد',
      stops: 'توقفات',
      selectFlight: 'اختيار الرحلة',
      passengerDetails: 'بيانات المسافرين',
      confirmReservation: 'إرسال طلب الحجز',
      perPassenger: 'للمسافر الواحد',
      totalFare: 'السعر الإجمالي المرجعي',
      backToResults: 'العودة للنتائج',
    },
    store: {
      title: 'سوق الطائرات والقوارب',
      subtitle:
        'قارن 47 طائرة وقارباً من Gulfstream وBombardier وAirbus وBoeing وEmbraer وAzimut وBenetti وSunseeker وRiva وLagoon.',
      searchPlaceholder: 'ابحث بالطائرة أو اليخت أو المصنع أو المحرك...',
      allDomains: 'الكل (طائرات وقوارب)',
      aircraftDomain: 'الطائرات (Aircraft)',
      boatsDomain: 'القوارب واليخوت (Boats)',
      allCategories: 'كل الفئات',
      allManufacturers: 'كل المصنعين',
      maxPrice: 'الحد الأقصى للسعر',
      inStockOnly: 'المتوفر للتسليم الفوري فقط',
      sortBy: 'ترتيب حسب',
      sortPopular: 'الأكثر طلباً',
      sortPriceAsc: 'السعر: من الأقل للأعلى',
      sortPriceDesc: 'السعر: من الأعلى للأقل',
      sortRating: 'الأعلى تقييماً',
      sortNewest: 'أحدث سنة صنع',
      addToCart: 'إضافة لطلب الشراء',
      viewDetails: 'المواصفات والملف',
      outOfStock: 'محجوز / مباع',
      available: 'جاهز للتسليم',
      resultsCount: 'طائرة وقارب مطابق للبحث',
      resetFilters: 'إعادة ضبط الفلاتر',
    },
    checkout: {
      title: 'إتمام الشراء والتسوية المالية',
      cartTitle: 'قائمة الشراء',
      emptyCart: 'لم يتم اختيار أي طائرة أو قارب بعد.',
      subtotal: 'إجمالي القيمة',
      discount: 'الخصم',
      shipping: 'النقل البحري / الجوي',
      free: 'بالتنسيق المباشر مع المكتب',
      total: 'الإجمالي المستحق',
      proceedCheckout: 'متابعة لإتمام الطلب',
      shippingDetails: 'المطار أو الميناء المستلم وبيانات المشتري',
      paymentMethod: 'وسيلة التسوية المعتمدة',
      applyCode: 'تطبيق',
      placeOrder: 'تأكيد طلب الشراء',
      stripeLabel: 'الدفع بالبطاقة عبر بوابة Stripe الآمنة',
      stripeUnavailable: 'مفاتيح الدفع المباشر Stripe غير مفعلة على الخادم حالياً.',
      codLabel: 'التسوية عند التسليم والفحص الفني الميداني',
      invoiceLabel: 'فاتورة ضمان بنكي / تحويل حسابي (Escrow)',
    },
    account: {
      signInHeading: 'الدخول إلى حسابك في TRAVELTECH',
      signInSub:
        'سجل الدخول بأمان عبر حساب Google لمتابعة طلبات التأشيرة وحجوزات الطيران ومشتريات الطائرات والقوارب.',
      googleSignIn: 'المتابعة باستخدام Google',
      signOut: 'تسجيل الخروج',
      profileTab: 'الملف الشخصي',
      ordersTab: 'طلبات الشراء',
      visasTab: 'طلبات التأشيرة',
      flightsTab: 'حجوزات الطيران',
      wishlistTab: 'المفضلة',
      transactionsTab: 'سجل المعاملات',
      saveProfile: 'حفظ البيانات',
    },
    footer: {
      tagline: 'منصة دولية متكاملة تجمع خدمات السفر والتأشيرات وبيع الطائرات والقوارب المعتمدة.',
      servicesHeading: 'الأقسام',
      officesHeading: 'مكاتبنا الدولية',
      complianceHeading: 'الامتثال والأمان',
      complianceNote:
        'قرارات التأشيرات تعود حصراً للسفارات. تخضع صفقات الطائرات والقوارب للفحص الفني والتسجيل الرسمي وحسابات الضمان.',
      copyright: '© 2026 TRAVELTECH MARKET. جميع الحقوق محفوظة.',
    },
  },
};
