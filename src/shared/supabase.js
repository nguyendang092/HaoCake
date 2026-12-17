import { createClient } from "@supabase/supabase-js";

// Lấy ở Supabase: Project Settings → API. Ghi vào file .env.local (xem .env.example).
// Thiếu hai biến này thì trang chạy bằng dữ liệu mẫu trong data.js, admin chạy chế độ thử.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key, {
  // pkce: link trong email quay về dạng ?code=…, không đụng phần #/… của bộ định tuyến
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" },
}) : null;
export const IS_REMOTE = !!supabase;
export const BUCKET = "cakes";
