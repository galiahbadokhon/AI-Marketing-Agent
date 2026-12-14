"use client";

import { createContext, useContext } from "react";

/** Lets any screen open the shared "new client workspace" flow (FR-A03 / alt 7a). */
export const ShellCtx = createContext<{ openNewClient: () => void }>({ openNewClient: () => {} });
export const useShell = () => useContext(ShellCtx);
