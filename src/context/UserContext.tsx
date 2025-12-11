import React, { createContext, useContext, useState, ReactNode } from "react";

export interface User {
  fullName: string;
  email: string;
  avatar?: string;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isChatFullScreen: boolean;
  setIsChatFullScreen: (val: boolean) => void;
  isVoiceChatOpen: boolean;
  setIsVoiceChatOpen: (val: boolean) => void;
  isDraggable: boolean;
  setIsDraggable: (val: boolean) => void;
  isSelectionMode: boolean;
  setIsSelectionMode: (val: boolean) => void;
  isFileSharing: boolean;
  setIsFileSharing: (val: boolean) => void;
  // Add new state for Agentic AI features
  selectedElement: any | null;
  setSelectedElement: (element: any | null) => void;
  aiContext: {
    selectedElement: any | null;
    canvasState: any;
    mode: 'ask' | 'agentic';
  };
  setAiContext: (context: any) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isChatFullScreen, setIsChatFullScreen] = useState(false);
  const [isVoiceChatOpen, setIsVoiceChatOpen] = useState(false);
  const [isFileSharing, setIsFileSharing] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(true);
  const [isDraggable, setIsDraggable] = useState(true);
  // Add new state for Agentic AI features
  const [selectedElement, setSelectedElement] = useState<any | null>(null);
  const [aiContext, setAiContext] = useState({
    selectedElement: null,
    canvasState: null,
    mode: 'ask' as 'ask' | 'agentic'
  });
  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        isChatFullScreen,
        setIsChatFullScreen,
        isVoiceChatOpen,
        setIsVoiceChatOpen,
        isFileSharing,
        setIsFileSharing,
        isSelectionMode,
        setIsSelectionMode,
        isDraggable,
        setIsDraggable,
        selectedElement,
        setSelectedElement,
        aiContext,
        setAiContext,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within a UserProvider");
  return context;
};
