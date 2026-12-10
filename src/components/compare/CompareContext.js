"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { comparePageHref } from "@/lib/compare/slug";
import {
  COMPARE_STORAGE_KEY,
  MAX_COMPARE_PRODUCTS,
  MIN_COMPARE_PRODUCTS,
  addTrayItem,
  loadTrayItems,
  removeTrayItem,
  serialiseTrayItems,
  trayItemFromProduct,
} from "@/lib/compare/tray";

const CompareContext = createContext(null);

// The tray is an external store (localStorage), read through
// useSyncExternalStore: the server snapshot is an empty tray, so
// the first paint never mismatches hydration, and the client
// snapshot is the stored tray. Same-tab writes dispatch a custom
// event (the "storage" event only fires in other tabs); the cached
// snapshot is re-parsed only when the raw stored string changes, so
// getSnapshot returns a stable reference.
const TRAY_CHANGE_EVENT = "techboto-compare-tray-change";
let cachedRaw = null;
let cachedItems = [];

/**
 * The stored tray items (cached: re-parsed only when the raw
 * stored string changes, so the snapshot reference is stable).
 * @returns {Array<object>}
 */
function getTraySnapshot() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = loadTrayItems(raw);
  }
  return cachedItems;
}

/**
 * The server snapshot: an empty tray, so server-rendered HTML
 * never claims products the server has not seen.
 * @returns {Array<object>}
 */
function getTrayServerSnapshot() {
  return [];
}

/**
 * Subscribe to tray changes: the "storage" event covers other
 * tabs, the custom event covers writes from this tab.
 * @param {() => void} listener
 * @returns {() => void} Unsubscribe function.
 */
function subscribeTray(listener) {
  const onStorage = (event) => {
    if (event.key === COMPARE_STORAGE_KEY) listener();
  };
  const onTrayChange = () => listener();
  window.addEventListener("storage", onStorage);
  window.addEventListener(TRAY_CHANGE_EVENT, onTrayChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(TRAY_CHANGE_EVENT, onTrayChange);
  };
}

/**
 * Persist the tray and notify subscribers (including this tab).
 * @param {Array<object>} items
 * @returns {void}
 */
function writeTray(items) {
  try {
    window.localStorage.setItem(
      COMPARE_STORAGE_KEY,
      serialiseTrayItems(items),
    );
  } catch {
    // Storage unavailable (private mode, quota) — the tray still
    // updates for this page load through the event below; it just
    // does not persist.
  }
  window.dispatchEvent(new Event(TRAY_CHANGE_EVENT));
}

/**
 * CompareProvider — the comparison tray, shared by the whole site.
 *
 * The tray holds up to 4 products, persisted in localStorage so it
 * survives navigation and reloads. The tray is the builder; the
 * comparison itself is addressed by URL (/compare/[slug]) and is
 * loaded from the database on the compare page, so a shared link
 * always shows current data.
 * @param {object} props
 * @param {import("react").ReactNode} props.children
 * @returns {import("react").ReactElement}
 */
export function CompareProvider({ children }) {
  const items = useSyncExternalStore(
    subscribeTray,
    getTraySnapshot,
    getTrayServerSnapshot,
  );

  const add = useCallback((product) => {
    const result = addTrayItem(
      getTraySnapshot(),
      trayItemFromProduct(product),
    );
    if (result.added) writeTray(result.items);
  }, []);

  const remove = useCallback((slug) => {
    writeTray(removeTrayItem(getTraySnapshot(), slug));
  }, []);

  const clear = useCallback(() => {
    writeTray([]);
  }, []);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isFull: items.length >= MAX_COMPARE_PRODUCTS,
      contains: (slug) => items.some((item) => item.slug === slug),
      add,
      remove,
      clear,
      compareHref:
        items.length >= MIN_COMPARE_PRODUCTS
          ? comparePageHref(items.map((item) => item.slug))
          : null,
    }),
    [items, add, remove, clear],
  );

  return (
    <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
  );
}

/**
 * The comparison tray. Throws outside a CompareProvider — every
 * public page is inside the provider in the root layout.
 * @returns {{ items: Array<object>, count: number, isFull: boolean,
 *   contains: (slug: string) => boolean,
 *   add: (product: object) => void, remove: (slug: string) => void,
 *   clear: () => void, compareHref: string|null }}
 */
export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used inside a CompareProvider");
  }
  return context;
}
