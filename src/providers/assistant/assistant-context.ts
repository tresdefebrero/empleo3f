"use client";

import type { AssistantChatState } from "@/types/assistant/client";
import { createContext } from "react";
import type { StoreApi } from "zustand/vanilla";

export const AssistantChatContext = createContext<
  StoreApi<AssistantChatState> | null
>(null);
