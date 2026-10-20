// ─── Enums ────────────────────────────────────────────────────────────────────

export type UserRole = 'CLIENT' | 'STAFF' | 'MANAGER' | 'SUPERADMIN' | 'DRIVER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type RestaurantStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';
export type SaaSPlan = 'STARTER' | 'CROISSANCE' | 'BUSINESS';
export type StaffRole = 'MANAGER' | 'STAFF' | 'CASHIER';
export type OrderMode = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';
export type DiscountType = 'PERCENTAGE' | 'FIXED';
export type TransactionStatus = 'SUCCESS' | 'PENDING' | 'FAILED';
export type InvoiceStatus = 'PAID' | 'PENDING';
export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'CANCELLED';
export type ModerationAction = 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type PostStatus = 'draft' | 'published';
export type NotificationType = 'order' | 'review' | 'system' | 'billing';

// ─── Base Models (from Prisma schema) ─────────────────────────────────────────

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
  deletedAt: string | null;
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
  registrationNumber: string | null;
  documentUrl: string | null;
  status: RestaurantStatus;
  currentPlan: SaaSPlan;
  mrrContribution: number;
  averageRating: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface RestaurantTeam {
  id: string;
  userId: string;
  restaurantId: string;
  role: StaffRole;
  pinCode: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Category {
  id: string;
  restaurantId: string;
  name: string;
  icon: string | null;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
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
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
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

export interface Order {
  id: string;
  orderNumber: string;
  restaurantId: string;
  customerId: string | null;
  customerName: string;
  orderMode: OrderMode;
  status: OrderStatus;
  totalAmount: number;
  discountAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productNameSnapshot: string;
  quantity: number;
  unitPriceSnapshot: number;
  createdAt: string;
  updatedAt: string;
}

export interface Promotion {
  id: string;
  restaurantId: string;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  applicableItems: string[] | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface LoyaltySettings {
  id: string;
  restaurantId: string;
  isActive: boolean;
  pointsPerCurrency: number;
  minOrderAmount: number;
  pointsToDiscount: number;
  discountValue: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerLoyalty {
  id: string;
  restaurantId: string;
  customerId: string;
  totalPoints: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionTransaction {
  id: string;
  restaurantId: string;
  planName: SaaSPlan;
  amount: number;
  paymentMethod: string;
  status: TransactionStatus;
  transactionDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantInvoice {
  id: string;
  restaurantId: string;
  amount: number;
  status: InvoiceStatus;
  invoiceDate: string;
  pdfUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantSettings {
  restaurantId: string;
  businessHours: BusinessHours | null;
  paymentMethods: PaymentMethod[] | null;
  themeColor: string;
  fontFamily: string;
  socialLinks: SocialLinks | null;
  legalMentions: string | null;
  privacyPolicy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ModerationLog {
  id: string;
  restaurantId: string;
  actionType: ModerationAction;
  reason: string | null;
  adminId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  restaurantId: string;
  title: string;
  content: string;
  status: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  restaurantId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  restaurantId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Faq {
  id: string;
  restaurantId: string;
  question: string;
  answer: string;
  displayOrder: number;
  createdAt: string;
}

export interface TeamInvitation {
  id: string;
  restaurantId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: StaffRole;
  token: string;
  status: InvitationStatus;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface RefreshToken {
  id: string;
  token: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
}

export interface PlatformIntegration {
  id: string;
  provider: string;
  country: string;
  isActive: boolean;
  credentials: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

// ─── Nested / Composite Types ─────────────────────────────────────────────────

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
}

export interface BusinessHours {
  day: string;
  open: string;
  close: string;
  active: boolean;
}

export interface PaymentMethod {
  name: string;
  active: boolean;
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  email: string;
  avatarUrl?: string;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

// Products API (GET /manager/products)
export interface ProductWithRelations extends Product {
  category: Category;
  reviews: ProductReview[];
  orderItems: OrderItem[];
}

// Categories API (GET /manager/categories)
// Returns Category[] directly

// Orders API (GET /manager/orders)
export interface OrderWithRelations extends Order {
  customer: Pick<User, 'id' | 'firstName' | 'lastName'> | null;
  items: OrderItem[];
}

// Team API (GET /manager/team)
export interface TeamMemberApi {
  id: string;
  user: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'phone' | 'status'>;
  role: StaffRole;
}

// Team API (GET /manager/team/invitations)
export type InvitationApi = TeamInvitation;

// Team invite response (POST /manager/team)
export interface TeamInviteResponse {
  method: 'direct' | 'invitation';
  message?: string;
}

// Notifications API (GET /manager/notifications)
export interface NotificationApi {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// Dashboard stats (GET /manager/dashboard)
export interface DashboardStats {
  revenueToday: number;
  ordersToday: number;
  activeProducts: number;
  pendingOrders: number;
  topDishes: TopDish[];
  weeklyData: WeeklyData[];
}

export interface TopDish {
  name: string;
  sales: number;
  pct: number;
}

export interface WeeklyData {
  day: string;
  orders: number;
  revenue: number;
}

// Subscription (GET /manager/subscription)
export interface SubscriptionResponse {
  currentPlan: SaaSPlan;
  invoices: Invoice[];
}

export interface Invoice {
  id: string;
  invoiceDate: string;
  amount: string;
  status: InvoiceStatus;
}

// Settings (GET /manager/settings)
export interface SettingsResponse {
  restaurant: Pick<Restaurant, 'name' | 'description' | 'address' | 'city' | 'country' | 'logoUrl' | 'coverUrl' | 'speciality' | 'registrationNumber' | 'documentUrl'>;
  businessHours: BusinessHours[];
  paymentMethods: PaymentMethod[];
  themeColor: string;
  fontFamily: string;
  socialLinks: SocialLinks;
  legalMentions: string;
  privacyPolicy: string;
}

// Public restaurant page (GET /restaurants/:slug)
export interface RestaurantPublic extends Restaurant {
  categories: Array<Category & { products: ProductWithRelations[] }>;
  posts: Post[];
  testimonials: Testimonial[];
  faqs: Faq[];
  settings: Pick<RestaurantSettings, 'themeColor' | 'fontFamily' | 'socialLinks' | 'legalMentions' | 'privacyPolicy'> | null;
}

// Upload response (POST /upload)
export interface UploadResponse {
  url: string;
}

// Generic API error
export interface ApiError {
  message: string;
}

// ─── UI / Component Types ─────────────────────────────────────────────────────

// MenuDash product shape (transformed from API)
export interface MenuProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryId: string;
  price: number;
  image: string;
  images: string[];
  active: boolean;
  stock?: number;
  reviews: ProductReview[];
  orderItems: OrderItem[];
}

// CommandesContent product shape
export interface CommandesProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  prepTime: string;
  image: string;
  tags: string[];
}

// CommandesContent local order item
export interface CommandesOrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
}

// Cart item (from store)
export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
  note?: string;
  restaurantId?: string;
  restaurantName?: string;
}

// Team member (UI model from EquipeContent)
export interface TeamMemberUI {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  status: string;
}

// Settings form state
export interface SettingsFormState {
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  logoUrl: string;
  coverUrl: string;
  themeColor: string;
  fontFamily: string;
  socialLinks: SocialLinks;
  legalMentions: string;
  privacyPolicy: string;
  speciality: string;
  registrationNumber: string;
  documentUrl: string;
}

// Loyalty settings form state
export interface LoyaltyFormState {
  isActive: boolean;
  pointsPerCurrency: number;
  pointsToDiscount: number;
  discountValue: number;
  minOrderAmount: number;
}

// Promotion form payload
export interface PromotionPayload {
  name: string;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  items: string[];
}

// Product form payload
export interface ProductPayload {
  name: string;
  description: string;
  categoryId: string;
  basePrice: number;
  stockQuantity: number;
  isActive: boolean;
  imageUrl: string;
  images: string[];
}

// Status config for order status rendering
export interface StatusConfig {
  label: string;
  emoji: string;
  bg: string;
  text: string;
  border: string;
  next: OrderStatus | null;
}

// Mode config for order mode rendering
export interface ModeConfig {
  label: string;
}
