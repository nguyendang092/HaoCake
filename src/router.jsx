import React, { useEffect, useState } from "react";
import { flushSync } from "react-dom";

// Router dựa trên hash: một file index.html, mỗi giao diện một đường dẫn (#/, #/app, #/admin…)
const read = () => window.location.hash.replace(/^#/, "") || "/";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Trình duyệt có View Transitions thì trang cũ mờ dần, trang mới trồi lên (CSS ở styles.css).
// Không có thì trang mới tự chạy hiệu ứng .page-enter.
export const HAS_VT = typeof document !== "undefined" && "startViewTransition" in document;
if (HAS_VT) document.documentElement.classList.add("has-vt");

export function useRoute() {
  const [path, setPath] = useState(read);
  useEffect(() => {
    const onChange = () => {
      const next = read();
      const apply = () => {
        flushSync(() => setPath(next));
        window.scrollTo({ top: 0, behavior: "instant" });
      };
      // Đổi #mục trong cùng trang thì không chạy hiệu ứng chuyển trang
      const same = next.split("#")[0] === path.split("#")[0];
      if (HAS_VT && !reduced() && !same) document.startViewTransition(apply);
      else apply();
    };
    // replace(): đổi địa chỉ tại chỗ, không cuộn và không chạy hiệu ứng chuyển trang
    const onReplace = () => setPath(read());
    window.addEventListener("hashchange", onChange);
    window.addEventListener("hc:replace", onReplace);
    return () => {
      window.removeEventListener("hashchange", onChange);
      window.removeEventListener("hc:replace", onReplace);
    };
  }, [path]);
  return path;
}

// Đổi địa chỉ mà không tính là chuyển trang (ví dụ gạt Đăng nhập ↔ Đăng ký)
export const replace = (to) => {
  history.replaceState(null, "", "#" + to);
  window.dispatchEvent(new Event("hc:replace"));
};

export const go = (to) => {
  window.location.hash = to;
};

export function Link({ to, children, ...rest }) {
  return (
    <a href={"#" + to} {...rest}>
      {children}
    </a>
  );
}
