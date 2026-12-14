import { createContext, useCallback, useContext, useMemo, useState } from 'react';

/** Which product sheet is open (and, when editing, which cart line). */
const MenuUIContext = createContext(null);

export function MenuUIProvider({ children }) {
  const [sheet, setSheet] = useState(null); // { item, editLine? }
  const openItem = useCallback((item, editLine = null) => setSheet({ item, editLine }), []);
  const closeItem = useCallback(() => setSheet(null), []);
  const value = useMemo(() => ({ sheet, openItem, closeItem }), [sheet, openItem, closeItem]);
  return <MenuUIContext.Provider value={value}>{children}</MenuUIContext.Provider>;
}

export const useMenuUI = () => useContext(MenuUIContext);
