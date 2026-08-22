// Minimal global toast utility. Any component can call `toast("message")`
// without prop-drilling; <ToastHost /> (mounted once in App.tsx) renders it.

export type ToastPayload = {
  id: number;
  message: string;
  icon?: string;
};

let counter = 0;

export function toast(message: string, icon: string = "✅") {
  const detail: ToastPayload = { id: ++counter, message, icon };
  window.dispatchEvent(new CustomEvent<ToastPayload>("bti-toast", { detail }));
}
