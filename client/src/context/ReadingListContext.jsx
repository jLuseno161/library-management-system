import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { useAuth } from './AuthContext.jsx';

const GUEST_KEY = 'readingList:guest';

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.some((b) => b.id === action.payload.id)) return state; // no duplicates
      return [...state, action.payload];
    case 'REMOVE_BOOK':
      return state.filter((b) => b.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

function loadList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Restore from localStorage. For a logged-in user, also merge in any list
// the person built as a guest (stretch task), skipping books already saved.
function initList({ storageKey, isGuest }) {
  const saved = loadList(storageKey);
  if (isGuest) return saved;
  const savedIds = new Set(saved.map((b) => b.id));
  const guestOnly = loadList(GUEST_KEY).filter((b) => !savedIds.has(b.id));
  return [...saved, ...guestOnly];
}

const ReadingListContext = createContext(null);

function ListState({ storageKey, isGuest, children }) {
  const [items, dispatch] = useReducer(readingListReducer, { storageKey, isGuest }, initList);

  // Persist every change. Once a user's account holds the merged list,
  // the guest copy is removed so it can't be merged twice.
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
      if (!isGuest) localStorage.removeItem(GUEST_KEY);
    } catch {
      /* storage full or blocked: the list still works for this session */
    }
  }, [items, storageKey, isGuest]);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isInList: (id) => items.some((b) => b.id === id),
      addBook: (book) => dispatch({ type: 'ADD_BOOK', payload: book }),
      removeBook: (id) => dispatch({ type: 'REMOVE_BOOK', payload: id }),
      clearList: () => dispatch({ type: 'CLEAR_LIST' }),
    }),
    [items],
  );

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function ReadingListProvider({ children }) {
  const { user } = useAuth();
  const isGuest = !user;
  const storageKey = isGuest ? GUEST_KEY : `readingList:user:${user.id}`;

  // key={storageKey} remounts ListState when someone logs in or out,
  // which reloads (and merges) the right list.
  return (
    <ListState key={storageKey} storageKey={storageKey} isGuest={isGuest}>
      {children}
    </ListState>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>');
  return ctx;
}