export type Language = 'en' | 'fr' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type PageView =
  | 'home'
  | 'visas'
  | 'flights'
  | 'fleet'
  | 'asset'
  | 'checkout'
  | 'account'
  | 'admin';

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  country: string;
  passportNumber: string;
  role: 'customer' | 'admin' | string;
  preferredLang: Language | string;
  createdAt?: string;
}

export interface FleetListing {
  id: number;
  slug: string;
  name: string;
  manufacturer: string;
  domain: 'Aircraft' | 'Boats' | string;
  category: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  engines: string;
  rangeNm: string;
  capacity: string;
  speed: string;
  lengthOrWingspan: string;
  yearBuilt: number;
  description: string;
  imageUrl: string;
  stock: number;
  rating: string;
  reviewCount: number;
  popularity: number;
  featured: boolean;
}

export interface FleetReview {
  id: number;
  listingId: number;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface VisaService {
  id: number;
  countryCode: string;
  countryName: string;
  region: string;
  visaType: 'Tourist' | 'Business' | 'Student' | 'Transit' | string;
  processingDays: string;
  serviceFee: number;
  governmentFee: number;
  validity: string;
  requiredDocuments: string[];
  eligibilityNotes: string;
}

export interface VisaDocumentMeta {
  name: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt?: string;
}

export interface VisaApplication {
  id: number;
  referenceCode: string;
  userId: number;
  serviceId: number;
  countryName: string;
  visaType: string;
  applicantName: string;
  applicantEmail: string;
  passportNumber: string;
  nationality: string;
  travelDate: string;
  purposeNotes: string;
  documents: VisaDocumentMeta[];
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'More Documents Required' | string;
  adminNotes: string;
  serviceFee: number;
  paymentStatus: string;
  createdAt: string;
}

export interface FlightOffer {
  id: string;
  flightNumber: string;
  airlineName: string;
  airlineCode: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  departureDate: string;
  returnDate: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  stopCity: string | null;
  cabinClass: 'Economy' | 'Business' | 'First Class';
  pricePerPassenger: number;
  seatsAvailable: number;
  aircraft: string;
  baggage: string;
  isDemoQuote: boolean;
}

export interface FlightPassenger {
  fullName: string;
  passportNumber: string;
  nationality: string;
  dateOfBirth: string;
}

export interface FlightBooking {
  id: number;
  bookingRef: string;
  flightNumber: string;
  airlineName: string;
  airlineCode: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  departureDate: string;
  returnDate: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  cabinClass: string;
  passengersCount: number;
  passengers: FlightPassenger[];
  totalPrice: number;
  isDemoQuote: boolean;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export interface CartItem {
  listing: FleetListing;
  quantity: number;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  country: string;
  postalCode: string;
  discountCode: string;
  discountAmount: number;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  items: {
    listingId: number;
    name: string;
    manufacturer: string;
    price: number;
    quantity: number;
    imageUrl: string;
  }[];
  createdAt: string;
}

export interface TransactionRecord {
  id: number;
  transactionRef: string;
  entityType: string;
  entityId: number;
  entityRef: string;
  amount: number;
  currency: string;
  provider: string;
  status: string;
  createdAt: string;
}

export interface DiscountCodeRecord {
  id: number;
  code: string;
  description: string;
  discountPercent: number;
  minOrderAmount: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
  expiresAt: string;
}

export interface FlightSearchPreset {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  passengers: number;
  cabinClass: 'Economy' | 'Business' | 'First Class';
}
