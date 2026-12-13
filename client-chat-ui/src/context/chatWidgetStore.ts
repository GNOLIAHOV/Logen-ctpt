import { createContext, useContext } from 'react';
import type { HouseItem, PublicSettings } from '../api/chatApi';

export interface ChatWidgetContextValue {
  isOpen: boolean;
  inputText: string;
  setInputText: (value: string) => void;
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  askAboutProperty: (propertyName: string, propertyCode?: string, isCommercial?: boolean) => void;
  houses: HouseItem[];
  settings: PublicSettings;
  refreshHouses: () => Promise<void>;
}

export const ChatWidgetContext = createContext<ChatWidgetContextValue | undefined>(undefined);

export function useChatWidget(): ChatWidgetContextValue {
  const context = useContext(ChatWidgetContext);
  if (!context) {
    throw new Error('useChatWidget must be used within a ChatWidgetProvider');
  }
  return context;
}
