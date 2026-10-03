export type UserRole = 'CLIENT' | 'STAFF' | 'MANAGER' | 'SUPERADMIN' | 'DRIVER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type RestaurantStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';
export type SaaSPlan = 'STARTER' | 'CROISSANCE' | 'BUSINESS';
export type StaffRole = 'MANAGER' | 'STAFF' | 'CASHIER';
export type OrderMode = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';
export type PaymentMethod = 'MTN_MONEY' | 'ORANGE_MONEY' | 'WAVE' | 'MOOV_MONEY' | 'CARD' | 'CASH';
export type DiscountType = 'PERCENTAGE' | 'FIXED';
export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';
export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  email: string | null;
  phone: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  role: UserRole;
  status: UserStatus;
  locationLat: number | null;
  locationLng: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantSettings {
  id?: string;
  restaurantId: string;
  themeColor?: string;
  fontFamily?: string;
  socialLinks?: Record<string, string>;
  openHours?: Record<string, string>;
  businessHours?: Record<string, string>;
  paymentMethods?: Record<string, any>;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  legalMentions?: string | null;
  privacyPolicy?: string | null;
  reservationsEnabled?: boolean;
  tablesCount?: number;
  reservationSlotMinutes?: number;
  maxPartySize?: number;
}

export interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string | null;
  city: string;
  country: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  logoUrl: string | null;
  coverUrl: string | null;
  speciality: string | null;
  status: RestaurantStatus;
  currentPlan: SaaSPlan;
  averageRating: number;
  createdAt: string;
  updatedAt: string;
  settings?: RestaurantSettings;
  categories?: Category[];
  posts?: Post[];
  faqs?: Faq[];
  testimonials?: Testimonial[];
}

export interface RestaurantListItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string;
  country: string;
  address: string;
  logoUrl: string | null;
  averageRating: number;
}

export interface Category {
  id: string;
  restaurantId: string;
  name: string;
  icon: string | null;
  displayOrder: number;
  products?: Product[];
}

export interface Product {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string | null;
  basePrice: number;
  imageUrl: string | null;
  images: string[];
  preparationTimeMinutes: number;
  tags: string[] | null;
  isActive: boolean;
  stockQuantity: number | null;
  reviews?: ProductReview[];
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  authorId: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productNameSnapshot: string;
  quantity: number;
  unitPriceSnapshot: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  restaurantId: string;
  customerId: string | null;
  customerName: string;
  orderMode: OrderMode;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  deliveryFee: number;
  discountAmount: number;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
  restaurant?: RestaurantListItem;
}

export interface Promotion {
  id: string;
  restaurantId: string;
  name: string;
  code: string | null;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  applicableItems: string[] | null;
  isActive: boolean;
}

export interface Testimonial {
  id: string;
  restaurantId: string;
  customerName: string;
  rating: number;
  comment: string;
  status?: ReviewStatus;
  createdAt: string;
}

export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export type NotificationType = 'NEW_ORDER' | 'ORDER_STATUS_CHANGE' | 'LOW_STOCK' | 'REVIEW' | 'SYSTEM' | 'RESERVATION' | 'CHAT_MESSAGE';

export interface Post {
  id: string;
  restaurantId: string;
  title: string;
  content: string;
  status: PostStatus;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  restaurantId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Faq {
  id: string;
  restaurantId: string;
  question: string;
  answer: string;
  displayOrder: number;
}

export interface RestaurantTeamMember {
  id: string;
  userId: string;
  restaurantId: string;
  role: StaffRole;
  user?: User;
}

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  recentOrders: Order[];
}

export interface PaymentInitResponse {
  transactionId: string;
  status: string;
  message: string;
}

export interface PromoValidationResponse {
  valid: boolean;
  discount: number;
  discountType: DiscountType;
  discountValue: number;
  promoName: string;
}

export interface AuthLoginResponse {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    email: string;
    avatarUrl?: string;
  };
  accessToken: string;
  refreshToken: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  note?: string;
}

export interface Reservation {
  id: string;
  restaurantId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  partySize: number;
  reservationDate: string;
  reservationTime: string;
  durationMinutes: number;
  tableNumber: number | null;
  status: ReservationStatus;
  specialRequests: string | null;
  confirmedAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  createdAt: string;
  updatedAt: string;
}
