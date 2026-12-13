import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ThemeAnimationType,
  useModeAnimation,
} from 'react-theme-switch-animation';
import { ThemeContext } from '@/context/useTheme';

const STORAGE_KEY = 'portfolio-theme';
const TRANSITION_DURATION_MS = 700;

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

function syncDomTheme(nextTheme) {
  if (typeof document === 'undefined') return;
  const resolved = nextTheme === 'light' ? 'light' : 'dark';
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.classList.remove('dark', 'light');
  root.classList.add(resolved);
  root.style.colorScheme = resolved;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', resolved === 'light' ? '#FCF5E3' : '#000000');
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, resolved);
  } catch {
    // ignore storage quota errors
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const cleanupTimerRef = useRef(null);
  const isDark = theme === 'dark';

  const handleDarkModeChange = useCallback(nextIsDark => {
    const nextTheme = nextIsDark ? 'dark' : 'light';
    syncDomTheme(nextTheme);
    setTheme(nextTheme);
  }, []);

  const { ref: toggleButtonRef, toggleSwitchTheme } = useModeAnimation({
    animationType: ThemeAnimationType.BLUR_CIRCLE,
    duration: TRANSITION_DURATION_MS,
    blurAmount: 4,
    globalClassName: 'dark',
    isDarkMode: isDark,
    onDarkModeChange: handleDarkModeChange,
  });

  useEffect(() => {
    syncDomTheme(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (cleanupTimerRef.current) {
        window.clearTimeout(cleanupTimerRef.current);
      }
      if (typeof document !== 'undefined') {
        delete document.documentElement.dataset.themeTransitioning;
      }
    };
  }, []);

  const toggleTheme = useCallback(async () => {
    const root = document.documentElement;
    if (cleanupTimerRef.current) {
      window.clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
    }

    root.dataset.themeTransitioning = 'true';
    try {
      await toggleSwitchTheme();
    } finally {
      cleanupTimerRef.current = window.setTimeout(() => {
        delete root.dataset.themeTransitioning;
        cleanupTimerRef.current = null;
      }, TRANSITION_DURATION_MS + 60);
    }
  }, [toggleSwitchTheme]);

  const value = useMemo(
    () => ({
      theme,
      isDark,
      toggleTheme,
      toggleButtonRef,
    }),
    [theme, isDark, toggleTheme, toggleButtonRef]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
