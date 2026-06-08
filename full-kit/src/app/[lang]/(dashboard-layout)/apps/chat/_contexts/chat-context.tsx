"use client"

import {
  createContext,
  useCallback,
  useReducer,
  useRef,
  useState,
} from "react"

import type { FileType } from "@/types"
import type { ReactNode } from "react"
import type { ChatContextType, ChatType } from "../types"

import { ChatReducer } from "../_reducers/chat-reducer"

// Create Kanban context
export const ChatContext = createContext<ChatContextType | undefined>(undefined)

export function ChatProvider({
  chatsData,
  children,
}: {
  chatsData: ChatType[]
  children: ReactNode
}) {
  // Reducer to manage Chat state
  const [chatState, dispatch] = useReducer(ChatReducer, {
    chats: chatsData,
    selectedChat: null,
  })

  // Sidebar state management
  const [isChatSidebarOpen, setIsChatSidebarOpen] = useState(false)

  // Global sending lock to prevent duplicate submissions across forms
  const isSendingRef = useRef(false)
  const [isSending, setIsSending] = useState(false)

  const withSendingLock = useCallback(
    async <T,>(fn: () => T): Promise<T | undefined> => {
      if (isSendingRef.current) return undefined
      isSendingRef.current = true
      setIsSending(true)
      try {
        return fn()
      } finally {
        isSendingRef.current = false
        setIsSending(false)
      }
    },
    []
  )

  // Handlers for message actions
  const handleAddTextMessage = useCallback(
    (text: string) => {
      void withSendingLock(() => {
        dispatch({ type: "addTextMessage", text })
      })
    },
    [withSendingLock]
  )

  const handleAddImagesMessage = useCallback(
    (images: FileType[]) => {
      void withSendingLock(() => {
        dispatch({ type: "addImagesMessage", images })
      })
    },
    [withSendingLock]
  )

  const handleAddFilesMessage = useCallback(
    (files: FileType[]) => {
      void withSendingLock(() => {
        dispatch({ type: "addFilesMessage", files })
      })
    },
    [withSendingLock]
  )

  // Handlers for chat actions
  const handleSetUnreadCount = useCallback(() => {
    dispatch({ type: "setUnreadCount" })
  }, [])

  // Selection handlers
  const handleSelectChat = useCallback((chat: ChatType) => {
    dispatch({ type: "selectChat", chat })
  }, [])

  return (
    <ChatContext.Provider
      value={{
        chatState,
        isChatSidebarOpen,
        isSending,
        setIsChatSidebarOpen,
        handleSelectChat,
        handleAddTextMessage,
        handleAddImagesMessage,
        handleAddFilesMessage,
        handleSetUnreadCount,
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}
