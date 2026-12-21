import type { FitPreference, Product, Size } from "@/data/mockStore";

export type AdminRole = "owner" | "admin" | "manager" | "staff" | "content";

export type OrderStatus =
  | "pending"
  | "qr_verification"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export type PaymentMethod = "cod" | "qr" | "cash" | "card" | "split";

export type PaymentStatus =
  | "unpaid"
  | "pending_verification"
  | "verified"
  | "cod_due"
  | "refunded";

export type OrderChannel = "web" | "instagram" | "tiktok" | "whatsapp" | "pos";

export type DeliveryZone = "inside_valley" | "outside_valley" | "pickup";

export interface LaymonOrderItem {
  productId: string;
  productName: string;
  shortName: string;
  sku: string;
  color: string;
  colorCode: string;
  size: Size;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  image: string;
}

export interface LaymonOrder {
  id: string; // e.g. LYM-2026-4102
  customerName: string;
  customerPhone: string;
  customerHandle?: string | undefined;
  city: string;
  landmark: string;
  deliveryZone: DeliveryZone;
  deliveryNotes?: string | undefined;
  channel: OrderChannel;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  qrReference?: string | undefined;
  qrProofUrl?: string | undefined;
  qrProofName?: string | undefined;
  fitDial?: FitPreference | undefined;
  colorLockConfirmed: boolean;
  items: LaymonOrderItem[];
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  couponCode?: string | undefined;
  total: number;
  stockRestored?: boolean | undefined;
  createdAt: string;
  updatedAt: string;
}

export interface LaymonCustomer {
  id: string;
  name: string;
  handle: string;
  email: string;
  phone: string;
  city: string;
  landmark?: string | undefined;
  channel: OrderChannel;
  ordersCount: number;
  totalSpent: number;
  loyaltyPoints: number;
  loyaltyTier: "Silver" | "Gold" | "Platinum" | "Black Card VIP";
  lastFitDial?: FitPreference | undefined;
  savedSize?: Size | undefined;
  tags: string[];
  notes?: string | undefined;
  verified: boolean;
  joinedAt: string;
  lastOrderAt: string;
}

export interface LaymonSubscriber {
  id: string;
  contact: string;
  contactType: "email" | "whatsapp";
  source: "insider_modal" | "footer" | "checkout" | "admin";
  createdAt: string;
}

export interface LaymonStockMovement {
  id: string;
  productId: string;
  productName: string;
  size: Size;
  sku: string;
  delta: number;
  type: "order" | "pos" | "restock" | "return" | "cancel_restock" | "adjustment" | "transfer";
  warehouseId?: string;
  referenceId?: string;
  note: string;
  actor: string;
  createdAt: string;
}

export interface LaymonWarehouse {
  id: string;
  code: string;
  name: string;
  type: "Flagship Store" | "Distribution Center" | "Reserve Vault";
  city: string;
  capacityPercentage: number;
  rfidActive: boolean;
  manager: string;
}

export interface LaymonInboundShipment {
  id: string;
  poNumber: string;
  supplier: string;
  itemsCount: number;
  totalUnits: number;
  origin: string;
  destination: string;
  status: "In Production" | "In Transit" | "Customs Cleared" | "QC Inspection" | "Received";
  eta: string;
  totalCost: number;
}

export interface LaymonCoupon {
  id: string;
  code: string;
  type: "percentage" | "fixed" | "free-shipping";
  discountValue: number;
  minOrderAmount: number;
  usageLimit: number;
  used: number;
  status: "active" | "scheduled" | "expired" | "disabled";
  validFrom: string;
  validUntil: string;
}

export interface LaymonCollection {
  id: string;
  name: string;
  season: string;
  status: "live" | "scheduled" | "draft" | "archived";
  dropNumber: number;
  launchDate: string;
  countdown?: string;
  image: string;
  description: string;
}

export interface LaymonReturnRequest {
  id: string;
  rmaNumber: string;
  orderId: string;
  customerName: string;
  customerPhone: string;
  productId?: string;
  itemName: string;
  itemSize: Size;
  reason: string;
  actionRequested: string;
  condition: string;
  channel: string;
  status: "QC Inspection" | "Approved" | "Restocked" | "Exchanged" | "Refunded";
  refundStatus: string;
  qcNotes?: string;
  requestedDate: string;
}

export interface LaymonCmsSection {
  id: string;
  sectionKey:
    | "HeroDuality"
    | "CatwalkRunway"
    | "ChromeRack"
    | "RadialOrbitBundle"
    | "FannedDeck"
    | "ColorPrism333";
  name: string;
  type: string;
  status: "published" | "draft";
  order: number;
  summary: string;
  featuredProductIds: string[];
  lastEdited: string;
}

export interface LaymonSettings {
  brandName: string;
  handle: string;
  tagline: string;
  origin: string;
  currency: "NPR";
  email: string;
  phone: string;
  whatsapp: string;
  studioAddress: string;
  hours: string;
  insideValleyFee: number;
  outsideValleyFee: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
  qrEnabled: boolean;
  qrMerchantLabel: string;
  lowStockThreshold: number;
}

export interface LaymonStaffMember {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: "active" | "invited" | "inactive";
  lastActive: string;
  permissions: string[];
  shift?: string;
}

export interface LaymonNotification {
  id: string;
  category: string;
  priority: "critical" | "high" | "medium" | "normal";
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  actionLabel?: string;
  actionUrl?: string;
}

export interface LaymonActivityLog {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
  type: "publish" | "update" | "order" | "inventory" | "coupon" | "cms" | "customer";
}

export interface LaymonDmConversation {
  id: string;
  customer: string;
  phone: string;
  channel: "whatsapp" | "instagram" | "tiktok";
  lastMessage: string;
  time: string;
  unread: number;
  status: "new" | "open" | "pending" | "closed";
  productId?: string;
  messages: Array<{ from: "customer" | "store"; text: string; time: string }>;
}

export interface LaymonDatabaseState {
  products: Product[];
  variantWarehouseSplit: Record<string, { warehouse: number; store: number; incoming: number }>;
  orders: LaymonOrder[];
  customers: LaymonCustomer[];
  subscribers: LaymonSubscriber[];
  stockMovements: LaymonStockMovement[];
  warehouses: LaymonWarehouse[];
  inboundShipments: LaymonInboundShipment[];
  coupons: LaymonCoupon[];
  collections: LaymonCollection[];
  returns: LaymonReturnRequest[];
  cmsSections: LaymonCmsSection[];
  settings: LaymonSettings;
  staff: LaymonStaffMember[];
  notifications: LaymonNotification[];
  activityLogs: LaymonActivityLog[];
  dmConversations: LaymonDmConversation[];
}

export interface AdminUserSession {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  mode: "supabase" | "local";
}
