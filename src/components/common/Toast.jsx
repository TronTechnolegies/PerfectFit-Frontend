import React, { useEffect } from "react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const styles = {
    success: "bg-green-100 text-green-600",
    error: "bg-red-100 text-red-500",
    info: "bg-blue-100 text-blue-500",
  };

  return (
    <div className="fixed top-4 right-4 z-50 max-w-[calc(100vw-2rem)]">
      <div className={`px-4 py-3 rounded-lg shadow border border-[#00000014] text-sm break-words ${styles[type]}`}>
        {message}
      </div>
    </div>
  );
}
