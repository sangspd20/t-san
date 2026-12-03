import { orders as seedOrders } from "@/data/orders";
import { canCancel, nextStatus, orderStatusLabels } from "@/types/order";
import type { Order, OrderStatus } from "@/types/order";

const ORDER_STORAGE_KEY = "tsan_mock_orders";

function readStoredOrders(): Order[] | null {
  try {
    const raw = window.localStorage.getItem(ORDER_STORAGE_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : null;
  } catch {
    return null;
  }
}

function saveOrders(items: Order[]) {
  if (typeof window !== "undefined") window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(items));
}

export function getOrders(): Order[] {
  if (typeof window === "undefined") return seedOrders;
  const stored = readStoredOrders();
  if (stored) return stored;
  saveOrders(seedOrders);
  return seedOrders;
}

export const getOrderById = (id: string) => getOrders().find((order) => order.id === id);

export const getOnlineOrders = () => getOrders().filter((order) => order.channel !== "POS");

function transitionOrder(orderId: string, status: OrderStatus, actor: string): Order | undefined {
  const orders = getOrders();
  const order = orders.find((item) => item.id === orderId);
  if (!order) return undefined;
  const at = new Date().toISOString();
  const updated: Order = {
    ...order,
    status,
    updatedAt: at,
    statusHistory: [
      ...order.statusHistory,
      { status, label: `Đơn đã chuyển sang ${orderStatusLabels[status]}`, at, by: actor },
    ],
  };
  saveOrders(orders.map((item) => (item.id === orderId ? updated : item)));
  return updated;
}

export function advanceOrder(orderId: string, actor: string): Order | undefined {
  const current = getOrderById(orderId);
  const next = current ? nextStatus[current.status] : undefined;
  return next ? transitionOrder(orderId, next, actor) : undefined;
}

export function cancelOrder(orderId: string, actor: string): Order | undefined {
  const current = getOrderById(orderId);
  return current && canCancel(current.status) ? transitionOrder(orderId, "CANCELLED", actor) : undefined;
}
