"use client";

import { createAssistantChatStore } from "@/stores/assistant/chat";
import { useState, type PropsWithChildren } from "react";
import { AssistantChatContext } from "./assistant-context";

export function AssistantProvider({ children }: PropsWithChildren) {
  const [store] = useState(createAssistantChatStore);
  return (
    <AssistantChatContext.Provider value={store}>
      {children}
    </AssistantChatContext.Provider>
  );
}
