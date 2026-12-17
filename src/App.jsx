import React from "react";
import { useRoute, Link } from "./router";
import { useCatalog } from "./shared/catalog";
import WebApp from "./web/WebApp";
import MobileApp from "./mobile/MobileApp";
import AdminApp from "./admin/AdminApp";
import DesignSystemPage from "./design-system/DesignSystemPage";

const PAGES = [
  ["/", "Website"],
  ["/app", "App mobile"],
  ["/admin", "Admin"],
  ["/design-system", "Design system"],
];

// Thanh chuyển giao diện, chỉ để xem bản mẫu. Bỏ đi khi đưa lên thật.
function PreviewSwitcher({ path }) {
  const area = path.startsWith("/app") ? "/app" : path.startsWith("/admin") ? "/admin" : path.startsWith("/design-system") ? "/design-system" : "/";
  return (
    <nav
      aria-label="Chuyển giao diện"
      style={{ viewTransitionName: "preview-switcher" }}
      className="hidden sm:flex fixed z-50 bottom-4 right-4 p-1 gap-0.5 rounded-2xl bg-[#0e2a5e]/90 backdrop-blur text-[13px] font-medium shadow-[0_30px_60px_-30px_rgba(21,91,196,.7)]"
    >
      {PAGES.map(([to, label]) => (
        <Link
          key={to}
          to={to}
          className={"h-8 px-3 inline-flex items-center rounded-xl " + (area === to ? "bg-white text-[var(--hc-ink)]" : "text-white/80 hover:text-white hover:bg-white/10")}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

// Build "npm run build:app" (đóng gói Android/iOS): chỉ có app mobile, mở thẳng màn chính
const IS_APP = import.meta.env.VITE_TARGET === "app";

export default function App() {
  const path = useRoute();
  useCatalog(); // dữ liệu bánh đổi (tải xong, admin vừa sửa) thì vẽ lại
  if (IS_APP) return <MobileApp path={path} standalone />;
  let page;
  if (path.startsWith("/app")) page = <MobileApp path={path} />;
  else if (path.startsWith("/admin")) page = <AdminApp path={path} />;
  else if (path.startsWith("/design-system")) page = <DesignSystemPage />;
  else page = <WebApp path={path} />;
  return (
    <>
      {page}
      {/* Chỉ hiện khi chạy thử trên máy (npm run dev), không lên web thật */}
      {import.meta.env.DEV && <PreviewSwitcher path={path} />}
    </>
  );
}
