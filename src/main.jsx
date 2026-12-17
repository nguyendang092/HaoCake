import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { loadCatalog } from "./shared/catalog";
import "./styles.css";

// Nạp danh mục và sản phẩm (từ Supabase nếu đã nối) rồi mới vẽ trang
loadCatalog().finally(() => {
  createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
