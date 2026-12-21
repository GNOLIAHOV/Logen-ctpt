import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_PUBLIC_SETTINGS,
  fetchHouses,
  fetchPublicSettings,
  warmUpAiAgent,
  type HouseItem,
  type PublicSettings,
} from '../api/chatApi';
import { ChatWidgetContext } from './chatWidgetStore';

const FOCUS_REFRESH_THROTTLE_MS = 30_000;

export function ChatWidgetProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [inputText, setInputText] = useState<string>('');
  const [houses, setHouses] = useState<HouseItem[]>([]);
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_PUBLIC_SETTINGS);

  const inFlightRef = useRef<Promise<void> | null>(null);
  const lastFetchAtRef = useRef<number>(0);

  const refreshHouses = useCallback(async () => {
    if (inFlightRef.current) {
      return inFlightRef.current;
    }

    const task = (async () => {
      try {
        const [housesRes, settingsRes] = await Promise.allSettled([
          fetchHouses(),
          fetchPublicSettings(),
        ]);
        lastFetchAtRef.current = Date.now();
        if (housesRes.status === 'fulfilled') {
          setHouses(housesRes.value);
        }
        if (settingsRes.status === 'fulfilled') {
          setSettings(settingsRes.value);
        }
      } finally {
        inFlightRef.current = null;
      }
    })();

    inFlightRef.current = task;
    return task;
  }, []);

  useEffect(() => {
    let active = true;

    const syncInitial = async () => {
      if (inFlightRef.current) {
        await inFlightRef.current;
        return;
      }

      const task = (async () => {
        try {
          const [housesRes, settingsRes] = await Promise.allSettled([
            fetchHouses(),
            fetchPublicSettings(),
          ]);
          lastFetchAtRef.current = Date.now();
          if (!active) return;
          if (housesRes.status === 'fulfilled') {
            setHouses(housesRes.value);
          }
          if (settingsRes.status === 'fulfilled') {
            setSettings(settingsRes.value);
          }
        } finally {
          inFlightRef.current = null;
        }
      })();

      inFlightRef.current = task;
      await task;
    };

    void syncInitial();
    warmUpAiAgent();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState !== 'visible') return;
      if (inFlightRef.current) return;
      if (Date.now() - lastFetchAtRef.current < FOCUS_REFRESH_THROTTLE_MS) return;
      void refreshHouses();
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [refreshHouses]);

  useEffect(() => {
    const brand = settings.brandName?.trim() || 'Logen Development';
    document.title = `${brand} - Cho thuê phòng trọ & mặt bằng`;
  }, [settings.brandName]);

  const openChat = () => setIsOpen(true);
  const closeChat = () => setIsOpen(false);
  const toggleChat = () => setIsOpen((prev) => !prev);

  const askAboutProperty = (
    propertyName: string,
    propertyCode?: string,
    isCommercial?: boolean,
  ) => {
    setIsOpen(true);
    const cleanCode = propertyCode?.trim();
    const label = cleanCode
      ? `${isCommercial ? 'mặt bằng' : 'phòng'} ${cleanCode}`
      : propertyName.trim();
    setInputText(`Mình muốn hỏi thêm và hẹn xem ${label} nhé.`);
  };

  return (
    <ChatWidgetContext.Provider
      value={{
        isOpen,
        inputText,
        setInputText,
        openChat,
        closeChat,
        toggleChat,
        askAboutProperty,
        houses,
        settings,
        refreshHouses,
      }}
    >
      {children}
    </ChatWidgetContext.Provider>
  );
}
