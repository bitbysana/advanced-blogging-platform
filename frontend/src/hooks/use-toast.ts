import { createContext, useContext } from "react";

export interface ToastAction {
  label: string;
  onSelect: () => void;
}

export type ShowToast = (message: string, action?: ToastAction) => void;

export const ToastContext = createContext<ShowToast>(() => undefined);

export const useToast = () => useContext(ToastContext);
