import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';

/**
 * Cart line shape:
 * { key, itemId, name, unitPrice, qty, choices: [{group, name, price}], addOns: [{id, name, price}], note }
 * unitPrice already includes priced choices and add-ons.
 */
const CartContext = createContext(null);
const STORAGE_KEY = 'pokay.cart.v1';

const lineKey = (l) =>
  [l.itemId, l.choices.map((c) => `${c.group}:${c.name}`).join('|'), l.addOns.map((a) => a.id).join('|'), l.note.trim()].join('§');

function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      const key = lineKey(action.line);
      const existing = state.find((l) => l.key === key);
      if (existing) return state.map((l) => (l.key === key ? { ...l, qty: l.qty + action.line.qty } : l));
      return [...state, { ...action.line, key }];
    }
    case 'replace': {
      const key = lineKey(action.line);
      const without = state.filter((l) => l.key !== action.key);
      const merge = without.find((l) => l.key === key);
      if (merge) return without.map((l) => (l.key === key ? { ...l, qty: l.qty + action.line.qty } : l));
      const idx = state.findIndex((l) => l.key === action.key);
      const next = [...without];
      next.splice(idx < 0 ? next.length : idx, 0, { ...action.line, key });
      return next;
    }
    case 'qty':
      return state.flatMap((l) => (l.key === action.key ? (action.qty > 0 ? [{ ...l, qty: action.qty }] : []) : [l]));
    case 'remove':
      return state.filter((l) => l.key !== action.key);
    case 'restore':
      return action.state;
    case 'clear':
      return [];
    default:
      return state;
  }
}

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [lines, dispatch] = useReducer(reducer, undefined, load);
  const [isOpen, setOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)), [lines]);

  const add = useCallback(
    (line) => {
      const before = lines;
      dispatch({ type: 'add', line });
      setToast({ id: Date.now(), name: line.name, qty: line.qty, undo: () => dispatch({ type: 'restore', state: before }) });
    },
    [lines],
  );

  const value = useMemo(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + l.qty * l.unitPrice, 0);
    return {
      lines,
      count,
      subtotal,
      add,
      replace: (key, line) => dispatch({ type: 'replace', key, line }),
      setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
      remove: (key) => dispatch({ type: 'remove', key }),
      clear: () => dispatch({ type: 'clear' }),
      isOpen,
      open: () => setOpen(true),
      close: () => setOpen(false),
      toast,
      dismissToast: () => setToast(null),
    };
  }, [lines, add, isOpen, toast]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
