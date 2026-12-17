import { useSyncExternalStore } from "react";
import { supabase, IS_REMOTE, BUCKET } from "./supabase";
import { CATEGORIES, PRODUCTS, CART, fmtCount } from "./data";

/* =====================================================================
   DANH MỤC VÀ SẢN PHẨM
   Web và app đọc PRODUCTS / CATEGORIES như cũ. File này nạp dữ liệu từ Supabase rồi thay
   nội dung hai mảng đó tại chỗ, sau đó báo React vẽ lại (useCatalog).
   Chưa nối Supabase: giữ dữ liệu mẫu, admin sửa trong bộ nhớ (mất khi tải lại trang).
   ===================================================================== */

const CACHE = "hc-catalog-v1";
let version = 0;
const listeners = new Set();
const emit = () => { version++; listeners.forEach((l) => l()); };
export const useCatalog = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => version);

/* ---------- Đổi qua lại giữa dòng trong bảng và dạng app dùng ---------- */
const toProduct = (r) => ({
  id: r.id, name: r.name, cat: r.category, occ: r.occasions || [],
  price: r.price, old: r.old_price || undefined, desc: r.description || "",
  images: r.images || [], img: (r.images || [])[0] || "",
  featured: !!r.featured, visible: r.visible !== false, sort: r.sort ?? 0,
  rating: Number(r.rating) || 0, count: r.review_count || 0, dist: r.rating_dist || [0, 0, 0, 0, 0],
  reviews: fmtCount(r.review_count || 0),
});
const toCategory = (r) => ({
  slug: r.slug, name: r.name, group: r.grp, desc: r.description || "", img: r.image_url || "",
  sort: r.sort ?? 0, visible: r.visible !== false,
});
const productRow = (p) => ({
  name: p.name.trim(), category: p.cat, occasions: p.occ, price: p.price, old_price: p.old || null,
  description: p.desc.trim(), images: p.images, featured: p.featured, visible: p.visible, sort: p.sort ?? 0,
});
const categoryRow = (c) => ({
  slug: c.slug, name: c.name.trim(), grp: c.group, description: c.desc.trim(), image_url: c.img, sort: c.sort ?? 0, visible: c.visible,
});
const byOrder = (a, b) => (a.sort ?? 0) - (b.sort ?? 0) || b.id - a.id;
const catOrder = (a, b) => (a.sort ?? 0) - (b.sort ?? 0);

/* ---------- Đưa dữ liệu vào trang ---------- */
function apply({ categories, products }) {
  const cats = categories.filter((c) => c.visible !== false).sort(catOrder);
  const prods = products.filter((p) => p.visible !== false && cats.some((c) => c.slug === p.cat)).sort(byOrder);
  CATEGORIES.splice(0, CATEGORIES.length, ...cats);
  PRODUCTS.splice(0, PRODUCTS.length, ...prods);
  // Giỏ hàng mẫu: giữ món còn bán, cập nhật giá mới
  const live = CART.map((it) => { const p = prods.find((x) => x.id === it.id); return p ? { ...p, size: it.size, qty: it.qty } : null; }).filter(Boolean);
  CART.splice(0, CART.length, ...live);
  emit();
}

const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE)); } catch { return null; } };
const writeCache = (d) => { try { localStorage.setItem(CACHE, JSON.stringify(d)); } catch { /* bộ nhớ đầy: bỏ qua */ } };

async function fetchRemote() {
  const [c, p] = await Promise.all([
    supabase.from("categories").select("*").order("sort"),
    supabase.from("products").select("*").order("sort").order("id", { ascending: false }),
  ]);
  if (c.error) throw c.error;
  if (p.error) throw p.error;
  return { categories: c.data.map(toCategory), products: p.data.map(toProduct) };
}

/* Gọi một lần lúc mở trang. Có bản lưu lần trước thì hiện ngay, rồi tải bản mới ở nền.
   Trả về true khi đã có dữ liệu để vẽ trang. */
export async function loadCatalog() {
  if (!IS_REMOTE) return true;
  const cached = readCache();
  if (cached) apply(cached);
  const fresh = fetchRemote()
    .then((d) => { apply(d); writeCache(d); })
    .catch((e) => console.warn("[Hảo Cake] Không tải được dữ liệu từ Supabase, dùng bản lưu trước hoặc dữ liệu mẫu:", e.message));
  if (!cached) await Promise.race([fresh, new Promise((r) => setTimeout(r, 4000))]);
  return true;
}

/* =====================================================================
   API CHO TRANG QUẢN TRỊ
   ===================================================================== */

// Bản sao toàn bộ dữ liệu (cả mục đang ẩn) cho chế độ thử
let mem = null;
const memory = () => {
  if (!mem) mem = {
    categories: CATEGORIES.map((c, i) => ({ ...c, sort: c.sort ?? i, visible: c.visible !== false })),
    products: PRODUCTS.map((p, i) => ({ ...p, images: p.images?.length ? p.images : p.img ? [p.img] : [], visible: p.visible !== false, sort: p.sort ?? i })),
  };
  return mem;
};
const syncFromMemory = () => apply({ categories: memory().categories, products: memory().products });

async function refreshLive() {
  if (!IS_REMOTE) return syncFromMemory();
  const d = await fetchRemote();
  apply(d); writeCache(d);
}

const NET = "Không kết nối được máy chủ, kiểm tra mạng rồi thử lại";
const isNet = (m = "") => /failed to fetch|network|load failed/i.test(m);
const fail = (error, msg) => { if (error) throw new Error(isNet(error.message) ? NET : msg + (error.message ? ": " + error.message : "")); };

export const api = {
  remote: IS_REMOTE,

  async listProducts() {
    if (!IS_REMOTE) return [...memory().products].sort(byOrder);
    const { data, error } = await supabase.from("products").select("*").order("sort").order("id", { ascending: false });
    fail(error, "Không tải được danh sách bánh");
    return data.map(toProduct);
  },

  async getProduct(id) {
    if (!IS_REMOTE) return memory().products.find((p) => p.id === id) || null;
    const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    fail(error, "Không tải được bánh");
    return data ? toProduct(data) : null;
  },

  async saveProduct(p) {
    let saved;
    if (!IS_REMOTE) {
      const m = memory();
      if (p.id) { m.products = m.products.map((x) => (x.id === p.id ? { ...x, ...p, img: p.images[0] || "", reviews: fmtCount(x.count) } : x)); saved = m.products.find((x) => x.id === p.id); }
      else {
        saved = { ...p, id: Math.max(0, ...m.products.map((x) => x.id)) + 1, img: p.images[0] || "", rating: 0, count: 0, dist: [0, 0, 0, 0, 0], reviews: "0", sort: Math.min(0, ...m.products.map((x) => x.sort ?? 0)) - 1 };
        m.products = [saved, ...m.products];
      }
    } else if (p.id) {
      const { data, error } = await supabase.from("products").update(productRow(p)).eq("id", p.id).select().single();
      fail(error, "Không lưu được bánh");
      saved = toProduct(data);
    } else {
      // Bánh mới lên đầu danh sách
      const { data: top } = await supabase.from("products").select("sort").order("sort").limit(1);
      const row = { ...productRow(p), sort: Math.min(0, top?.[0]?.sort ?? 0) - 1 };
      const { data, error } = await supabase.from("products").insert(row).select().single();
      fail(error, "Không thêm được bánh");
      saved = toProduct(data);
    }
    await refreshLive();
    return saved;
  },

  async setProductFlags(id, flags) {
    if (!IS_REMOTE) { memory().products = memory().products.map((x) => (x.id === id ? { ...x, ...flags } : x)); return refreshLive(); }
    const { error } = await supabase.from("products").update(flags).eq("id", id);
    fail(error, "Không cập nhật được");
    await refreshLive();
  },

  async deleteProduct(p) {
    if (!IS_REMOTE) { memory().products = memory().products.filter((x) => x.id !== p.id); return refreshLive(); }
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    fail(error, "Không xoá được bánh");
    await removeImages(p.images);
    await refreshLive();
  },

  async listCategories() {
    if (!IS_REMOTE) return [...memory().categories].sort(catOrder);
    const { data, error } = await supabase.from("categories").select("*").order("sort");
    fail(error, "Không tải được danh mục");
    return data.map(toCategory);
  },

  // originalSlug: mã cũ khi sửa (đổi mã thì bánh trong danh mục tự đi theo)
  async saveCategory(c, originalSlug) {
    if (!IS_REMOTE) {
      const m = memory();
      if (originalSlug) {
        m.categories = m.categories.map((x) => (x.slug === originalSlug ? { ...x, ...c } : x));
        if (originalSlug !== c.slug) m.products = m.products.map((p) => (p.cat === originalSlug ? { ...p, cat: c.slug } : p));
      } else m.categories = [...m.categories, { ...c, sort: Math.max(-1, ...m.categories.map((x) => x.sort ?? 0)) + 1 }];
      return refreshLive();
    }
    if (originalSlug) {
      const { error } = await supabase.from("categories").update(categoryRow(c)).eq("slug", originalSlug);
      fail(error, "Không lưu được danh mục");
    } else {
      const { data: last } = await supabase.from("categories").select("sort").order("sort", { ascending: false }).limit(1);
      const { error } = await supabase.from("categories").insert({ ...categoryRow(c), sort: (last?.[0]?.sort ?? -1) + 1 });
      fail(error, error?.code === "23505" ? "Mã danh mục này đã có" : "Không thêm được danh mục");
    }
    await refreshLive();
  },

  async moveCategory(list, from, to) {
    const next = [...list];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    const sorted = next.map((c, i) => ({ ...c, sort: i }));
    if (!IS_REMOTE) { memory().categories = sorted; await refreshLive(); return sorted; }
    const results = await Promise.all(sorted.map((c) => supabase.from("categories").update({ sort: c.sort }).eq("slug", c.slug)));
    fail(results.find((r) => r.error)?.error, "Không đổi được thứ tự");
    await refreshLive();
    return sorted;
  },

  async deleteCategory(c) {
    if (!IS_REMOTE) { memory().categories = memory().categories.filter((x) => x.slug !== c.slug); return refreshLive(); }
    const { error } = await supabase.from("categories").delete().eq("slug", c.slug);
    fail(error, error?.code === "23503" ? "Danh mục còn bánh, hãy chuyển hoặc xoá bánh trước" : "Không xoá được danh mục");
    await removeImages([c.img]);
    await refreshLive();
  },

  uploadImage,
};

/* ---------- Ảnh: tự thu nhỏ trước khi tải lên ---------- */
// Ảnh chụp điện thoại thường 3–8MB. Thu về cạnh dài 1600px, WebP (hoặc JPEG nếu trình duyệt không xuất được WebP).
async function compress(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = (t, q) => new Promise((r) => canvas.toBlob(r, t, q));
  let out = await blob("image/webp", 0.85);
  if (!out || out.type !== "image/webp") out = await blob("image/jpeg", 0.85);
  return out;
}

export async function uploadImage(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) && !/\.(jpe?g|png|webp|heic)$/i.test(file.name)) throw new Error("Chỉ nhận ảnh JPG, PNG hoặc WebP");
  let blob;
  try { blob = await compress(file); } catch { throw new Error("Không đọc được ảnh này, hãy thử ảnh JPG hoặc PNG"); }
  if (!IS_REMOTE) return new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
  fail(error, "Không tải được ảnh lên");
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Chỉ xoá ảnh nằm trong kho của mình, không đụng ảnh ngoài (Unsplash)
async function removeImages(urls = []) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const paths = urls.filter((u) => u && u.includes(marker)).map((u) => decodeURIComponent(u.split(marker)[1]));
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
}
export const removeUploaded = (urls) => (IS_REMOTE ? removeImages(urls) : Promise.resolve());

/* =====================================================================
   ĐĂNG NHẬP QUẢN TRỊ
   ===================================================================== */
export const adminAuth = {
  async session() {
    if (!IS_REMOTE) return { demo: true };
    const { data } = await supabase.auth.getSession();
    return data.session;
  },
  async isAdmin() {
    if (!IS_REMOTE) return true;
    const { data, error } = await supabase.rpc("is_admin");
    return !error && data === true;
  },
  async signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(error.message === "Invalid login credentials" ? "Email hoặc mật khẩu chưa đúng" : isNet(error.message) ? NET : error.message);
  },
  signOut: () => (IS_REMOTE ? supabase.auth.signOut() : Promise.resolve()),
  onChange(cb) {
    if (!IS_REMOTE) return () => {};
    const { data } = supabase.auth.onAuthStateChange((_e, s) => cb(s));
    return () => data.subscription.unsubscribe();
  },
};

/* ---------- Tiện ích ---------- */
// "Bánh Kem Dâu Đà Lạt" -> "banh-kem-dau-da-lat"
export const slugify = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
