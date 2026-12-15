import { createContext, useCallback, useContext, useRef, useState } from "react";

// Small "toast" message at the bottom of the screen (like the prototype).
// Usage:  const toast = useToast();  toast("Item deleted");
const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const timer = useRef(null);

  const toast = useCallback((msg) => {
    setMessage(msg);
    setShow(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShow(false), 2200);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className={`lf-toast ${show ? "show" : ""}`} role="status">
        {message}
      </div>
    </ToastContext.Provider>
  );
};
