// Tài khoản khách mua bánh: đăng ký, đăng nhập, quên mật khẩu, đăng xuất.
// Chạy bằng Supabase Auth. Thiếu .env.local thì chạy chế độ thử (lưu tạm trong máy).
// Tài khoản admin dùng chung hệ thống này; quyền sửa bánh do bảng `admins` quyết định.
import { useSyncExternalStore } from "react";
import { supabase, IS_REMOTE } from "./supabase.js";

const NET = "Không kết nối được máy chủ, kiểm tra mạng rồi thử lại";
const isNet = (m = "") => /fetch|network|load failed/i.test(m);

// Đổi lỗi của Supabase sang câu tiếng Việt. field: ô nào sẽ hiện lỗi.
function vi(error) {
  const m = (error?.message || "").toLowerCase();
  const code = error?.code || "";
  if (isNet(m)) return { msg: NET };
  if (code === "invalid_credentials" || m.includes("invalid login credentials")) return { msg: "Email hoặc mật khẩu chưa đúng", field: "password" };
  if (code === "email_not_confirmed" || m.includes("email not confirmed")) return { msg: "Email này chưa kích hoạt. Mở hộp thư, bấm link xác nhận rồi đăng nhập lại.", unconfirmed: true };
  if (code === "user_already_exists" || m.includes("already registered")) return { msg: "Email này đã có tài khoản. Bạn đăng nhập nhé.", field: "email" };
  if (code === "weak_password" || m.includes("password should")) return { msg: "Mật khẩu quá dễ đoán, thêm chữ số hoặc ký tự đặc biệt", field: "password" };
  if (code.includes("rate_limit") || m.includes("rate limit") || m.includes("security purposes")) return { msg: "Thao tác quá nhiều lần. Đợi vài phút rồi thử lại." };
  if (code === "same_password") return { msg: "Mật khẩu mới phải khác mật khẩu cũ", field: "password" };
  if (m.includes("sending") && m.includes("email")) return { msg: "Tiệm chưa gửi được email xác nhận. Bạn thử lại sau ít phút, hoặc nhắn tiệm qua Zalo nhé." };
  if (m.includes("signups not allowed")) return { msg: "Tiệm đang tạm ngừng nhận đăng ký mới" };
  return { msg: error?.message || "Có lỗi xảy ra, thử lại sau" };
}
const fail = (error) => { const e = new Error(); Object.assign(e, vi(error)); e.message = e.msg; return e; };

// Link trong email đưa khách về đúng trang này (cần thêm địa chỉ vào Supabase → Authentication → URL Configuration).
// Trong app điện thoại, trang chạy ở https://localhost nên link phải trỏ về web thật (VITE_SITE_URL).
export const IS_APP = import.meta.env.VITE_TARGET === "app";
const SITE = (import.meta.env.VITE_SITE_URL || "").replace(/\/+$/, "");
const back = (route) => (IS_APP && SITE ? SITE + "/" : window.location.origin + window.location.pathname) + "#" + route;

/* ---------- Trạng thái đăng nhập, dùng được trong mọi component ---------- */
let state = { ready: !IS_REMOTE, user: null, recovery: false };
const subs = new Set();
const emit = (patch) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };

const DEMO_KEY = "hc-demo-user";
if (!IS_REMOTE) {
  try { state.user = JSON.parse(localStorage.getItem(DEMO_KEY)) || null; } catch { /* bỏ qua */ }
} else {
  supabase.auth.getSession().then(({ data }) => emit({ ready: true, user: data.session?.user ? shape(data.session.user) : null }));
  supabase.auth.onAuthStateChange((event, s) => {
    emit({ ready: true, user: s?.user ? shape(s.user) : null, ...(event === "PASSWORD_RECOVERY" ? { recovery: true } : {}) });
  });
  // Link trong email mang ?code=… — Supabase đổi code lấy phiên rồi mình xoá code khỏi thanh địa chỉ
  if (new URLSearchParams(window.location.search).has("code"))
    supabase.auth.getSession().finally(() => history.replaceState(history.state, "", window.location.pathname + window.location.hash));
}

function shape(u) {
  const m = u.user_metadata || {};
  return { id: u.id, email: u.email, name: m.name || m.full_name || (u.email || "").split("@")[0], phone: m.phone || "", avatar: m.avatar_url || "" };
}

export function useAccount() {
  return useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state);
}

/* ---------- Thao tác ---------- */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const demoSave = (u) => { localStorage.setItem(DEMO_KEY, JSON.stringify(u)); emit({ user: u }); };

export const account = {
  async signIn(email, password) {
    if (!IS_REMOTE) { await wait(900); demoSave({ id: "demo", email, name: email.split("@")[0], phone: "" }); return; }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) throw fail(error);
  },

  // Trả về { needConfirm: true } khi Supabase còn bật xác nhận email
  async signUp({ name, phone, email, password }) {
    const meta = { name: name.trim(), phone: phone.replace(/[\s.]/g, "") };
    if (!IS_REMOTE) { await wait(1100); demoSave({ id: "demo", email, ...meta }); return { needConfirm: false }; }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(), password,
      options: { data: meta, emailRedirectTo: back("/tai-khoan") },
    });
    if (error) throw fail(error);
    // Email đã có tài khoản: Supabase không báo lỗi mà trả user không có danh tính, để tránh lộ email
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0)
      throw fail({ code: "user_already_exists" });
    return { needConfirm: !data.session };
  },

  async resend(email) {
    if (!IS_REMOTE) return;
    const { error } = await supabase.auth.resend({ type: "signup", email: email.trim().toLowerCase(), options: { emailRedirectTo: back("/tai-khoan") } });
    if (error) throw fail(error);
  },

  async forgot(email) {
    if (!IS_REMOTE) { await wait(900); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: back("/dat-lai-mat-khau") });
    if (error) throw fail(error);
  },

  async setPassword(password) {
    if (!IS_REMOTE) { await wait(900); return; }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw fail(error);
    emit({ recovery: false });
  },

  async update({ name, phone }) {
    const meta = { name: name.trim(), phone: phone.replace(/[\s.]/g, "") };
    if (!IS_REMOTE) { await wait(700); demoSave({ ...state.user, ...meta }); return; }
    const { error } = await supabase.auth.updateUser({ data: meta });
    if (error) throw fail(error);
  },

  async google() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back("/tai-khoan") } });
    if (error) throw fail(error);
  },

  // Xoá hẳn tài khoản (Google Play bắt buộc có). Đơn đã đặt vẫn giữ để tiệm đối soát, chỉ bỏ liên kết với tài khoản.
  async deleteAccount() {
    if (!IS_REMOTE) { await wait(900); localStorage.removeItem(DEMO_KEY); emit({ user: null }); return; }
    const { error } = await supabase.rpc("delete_my_account");
    if (error) {
      if (/function .*delete_my_account|could not find/i.test(error.message)) throw new Error("Tiệm chưa bật chức năng xoá tài khoản. Bạn gọi hoặc nhắn tiệm để được xoá nhé.");
      if (/admin/i.test(error.message)) throw new Error("Tài khoản quản trị không xoá ở đây được.");
      throw fail(error);
    }
    await supabase.auth.signOut({ scope: "local" });
    emit({ user: null });
  },

  async signOut() {
    if (!IS_REMOTE) { localStorage.removeItem(DEMO_KEY); emit({ user: null }); return; }
    await supabase.auth.signOut();
  },
};

// Nút Google chỉ hiện khi đã bật Google trong Supabase → Authentication → Providers
let googleOn = null;
export async function googleEnabled() {
  if (!IS_REMOTE || IS_APP) return false; // Google chặn đăng nhập trong khung web của app
  if (googleOn !== null) return googleOn;
  try {
    const r = await fetch(import.meta.env.VITE_SUPABASE_URL + "/auth/v1/settings", { headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY } });
    googleOn = !!(await r.json()).external?.google;
  } catch { googleOn = false; }
  return googleOn;
}
