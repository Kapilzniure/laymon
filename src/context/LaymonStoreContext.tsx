import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { products as fallbackProducts, type Product, type Size } from "@/data/mockStore";
import {
  addSubscriberApi,
  adjustVariantStockApi,
  createLaymonOrderApi,
  deleteCouponApi,
  deleteProductApi,
  fetchLaymonState,
  resetLocalState,
  resolveReturnApi,
  saveLocalState,
  syncSavedFitsToBackend,
  transitionOrderStatusApi,
  updateCmsSectionApi,
  updateSettingsApi,
  uploadLaymonFile,
  upsertCollectionApi,
  upsertCouponApi,
  upsertProductApi,
  type CreateOrderRequest,
  type ProductUpsertInput,
} from "@/services/laymonApi";
import { buildInitialLaymonState } from "@/services/laymonSeed";
import type {
  LaymonCmsSection,
  LaymonCollection,
  LaymonCoupon,
  LaymonDatabaseState,
  LaymonOrder,
  LaymonSettings,
  LaymonSubscriber,
  OrderStatus,
  PaymentStatus,
} from "@/services/laymonTypes";

interface LaymonStoreContextValue {
  state: LaymonDatabaseState;
  backendMode: "supabase" | "local";
  loading: boolean;
  products: Product[];
  getProductById: (id: string) => Product | undefined;
  swatchesForProduct: (product: Product) => Product[];
  refresh: () => Promise<void>;
  createOrder: (input: CreateOrderRequest) => Promise<LaymonOrder>;
  transitionOrderStatus: (
    orderId: string,
    status: OrderStatus,
    paymentStatus?: PaymentStatus,
    actorName?: string,
  ) => Promise<void>;
  upsertProduct: (
    product: ProductUpsertInput,
    actorName?: string,
  ) => Promise<Product>;
  deleteProduct: (productId: string, actorName?: string) => Promise<void>;
  adjustVariantStock: (params: {
    productId: string;
    size: Size;
    warehouseDelta: number;
    storeDelta: number;
    note: string;
    type?: "restock" | "adjustment" | "transfer";
    actor?: string;
  }) => Promise<void>;
  addSubscriber: (
    contact: string,
    source: LaymonSubscriber["source"],
  ) => Promise<{ subscriber: LaymonSubscriber; duplicate: boolean }>;
  upsertCoupon: (
    coupon: Omit<LaymonCoupon, "id" | "used"> & { id?: string; used?: number },
  ) => Promise<void>;
  deleteCoupon: (couponId: string) => Promise<void>;
  upsertCollection: (collection: LaymonCollection) => Promise<void>;
  updateCmsSection: (section: LaymonCmsSection) => Promise<void>;
  resolveReturn: (
    returnId: string,
    resolution: "Restocked" | "Exchanged" | "Refunded",
  ) => Promise<void>;
  updateSettings: (patch: Partial<LaymonSettings>) => Promise<void>;
  markAllNotificationsRead: () => void;
  toggleNotificationRead: (id: string) => void;
  addCustomerNote: (customerId: string, note: string) => void;
  sendDmReply: (conversationId: string, text: string) => void;
  uploadMedia: (
    file: File,
    kind: "product-media" | "qr-proof",
  ) => Promise<{ url: string; fileName: string }>;
  syncSavedFits: (ids: string[]) => Promise<void>;
  resetDemoData: () => void;
}

const LaymonStoreContext = createContext<LaymonStoreContextValue | null>(null);

export function LaymonStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LaymonDatabaseState>(() => buildInitialLaymonState());
  const [backendMode, setBackendMode] = useState<"supabase" | "local">("local");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchLaymonState();
      setState(res.state);
      setBackendMode(res.backendMode);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of state.products) map.set(p.id, p);
    return map;
  }, [state.products]);

  const getProductById = useCallback(
    (id: string) => productMap.get(id) ?? fallbackProducts.find((p) => p.id === id),
    [productMap],
  );

  const swatchesForProduct = useCallback(
    (product: Product) => state.products.filter((v) => v.swatchGroup === product.swatchGroup),
    [state.products],
  );

  const createOrder = useCallback(
    async (input: CreateOrderRequest) => {
      const { order, nextState } = await createLaymonOrderApi(state, input);
      setState(nextState);
      return order;
    },
    [state],
  );

  const transitionOrderStatus = useCallback(
    async (
      orderId: string,
      status: OrderStatus,
      paymentStatus?: PaymentStatus,
      actorName?: string,
    ) => {
      const nextState = await transitionOrderStatusApi(
        state,
        orderId,
        status,
        paymentStatus,
        actorName,
      );
      setState(nextState);
    },
    [state],
  );

  const upsertProduct = useCallback(
    async (product: ProductUpsertInput, actorName?: string) => {
      const { product: saved, nextState } = await upsertProductApi(state, product, actorName);
      setState(nextState);
      return saved;
    },
    [state],
  );

  const deleteProduct = useCallback(
    async (productId: string, actorName?: string) => {
      const nextState = await deleteProductApi(state, productId, actorName);
      setState(nextState);
    },
    [state],
  );

  const adjustVariantStock = useCallback(
    async (params: {
      productId: string;
      size: Size;
      warehouseDelta: number;
      storeDelta: number;
      note: string;
      type?: "restock" | "adjustment" | "transfer";
      actor?: string;
    }) => {
      const nextState = await adjustVariantStockApi(state, params);
      setState(nextState);
    },
    [state],
  );

  const addSubscriber = useCallback(
    async (contact: string, source: LaymonSubscriber["source"]) => {
      const res = await addSubscriberApi(state, contact, source);
      setState(res.nextState);
      return { subscriber: res.subscriber, duplicate: res.duplicate };
    },
    [state],
  );

  const upsertCoupon = useCallback(
    async (coupon: Omit<LaymonCoupon, "id" | "used"> & { id?: string; used?: number }) => {
      const nextState = await upsertCouponApi(state, coupon);
      setState(nextState);
    },
    [state],
  );

  const deleteCoupon = useCallback(
    async (couponId: string) => {
      const nextState = await deleteCouponApi(state, couponId);
      setState(nextState);
    },
    [state],
  );

  const upsertCollection = useCallback(
    async (collection: LaymonCollection) => {
      const nextState = await upsertCollectionApi(state, collection);
      setState(nextState);
    },
    [state],
  );

  const updateCmsSection = useCallback(
    async (section: LaymonCmsSection) => {
      const nextState = await updateCmsSectionApi(state, section);
      setState(nextState);
    },
    [state],
  );

  const resolveReturn = useCallback(
    async (returnId: string, resolution: "Restocked" | "Exchanged" | "Refunded") => {
      const nextState = await resolveReturnApi(state, returnId, resolution);
      setState(nextState);
    },
    [state],
  );

  const updateSettings = useCallback(
    async (patch: Partial<LaymonSettings>) => {
      const nextState = await updateSettingsApi(state, patch);
      setState(nextState);
    },
    [state],
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => {
      const next = {
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      };
      saveLocalState(next);
      return next;
    });
  }, []);

  const toggleNotificationRead = useCallback((id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, read: !n.read } : n,
        ),
      };
      saveLocalState(next);
      return next;
    });
  }, []);

  const addCustomerNote = useCallback((customerId: string, note: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        customers: prev.customers.map((c) => (c.id === customerId ? { ...c, notes: note } : c)),
      };
      saveLocalState(next);
      return next;
    });
  }, []);

  const sendDmReply = useCallback((conversationId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const nowTime = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
    setState((prev) => {
      const next = {
        ...prev,
        dmConversations: prev.dmConversations.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                unread: 0,
                status: "open" as const,
                lastMessage: clean,
                time: "Just now",
                messages: [...conv.messages, { from: "store" as const, text: clean, time: nowTime }],
              }
            : conv,
        ),
      };
      saveLocalState(next);
      return next;
    });
  }, []);

  const resetDemoData = useCallback(() => {
    setState(resetLocalState());
  }, []);

  const value = useMemo<LaymonStoreContextValue>(
    () => ({
      state,
      backendMode,
      loading,
      products: state.products,
      getProductById,
      swatchesForProduct,
      refresh,
      createOrder,
      transitionOrderStatus,
      upsertProduct,
      deleteProduct,
      adjustVariantStock,
      addSubscriber,
      upsertCoupon,
      deleteCoupon,
      upsertCollection,
      updateCmsSection,
      resolveReturn,
      updateSettings,
      markAllNotificationsRead,
      toggleNotificationRead,
      addCustomerNote,
      sendDmReply,
      uploadMedia: uploadLaymonFile,
      syncSavedFits: syncSavedFitsToBackend,
      resetDemoData,
    }),
    [
      state,
      backendMode,
      loading,
      getProductById,
      swatchesForProduct,
      refresh,
      createOrder,
      transitionOrderStatus,
      upsertProduct,
      deleteProduct,
      adjustVariantStock,
      addSubscriber,
      upsertCoupon,
      deleteCoupon,
      upsertCollection,
      updateCmsSection,
      resolveReturn,
      updateSettings,
      markAllNotificationsRead,
      toggleNotificationRead,
      addCustomerNote,
      sendDmReply,
      resetDemoData,
    ],
  );

  return <LaymonStoreContext.Provider value={value}>{children}</LaymonStoreContext.Provider>;
}

export function useLaymonStore(): LaymonStoreContextValue {
  const ctx = useContext(LaymonStoreContext);
  if (!ctx) {
    throw new Error("useLaymonStore must be used inside LaymonStoreProvider");
  }
  return ctx;
}
