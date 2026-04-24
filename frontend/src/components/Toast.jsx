import { useEffect } from "react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  if (!message) return null;

  return (
    <div style={{ ...toast, background: colors[type] }}>
      {message}
    </div>
  );
}

const toast = {
  position: "fixed",
  top: 20,
  right: 20,
  padding: "10px 15px",
  borderRadius: 8,
  color: "white",
  zIndex: 9999
};

const colors = {
  success: "#16a34a",
  error: "#dc2626",
  info: "#2563eb"
};