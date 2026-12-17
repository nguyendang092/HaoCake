// Tạo supabase/seed.sql từ dữ liệu mẫu trong src/shared/data.js.
// Chạy: node scripts/make-seed.mjs
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const tmp = join(mkdtempSync(join(tmpdir(), "hc-seed-")), "data.mjs");
writeFileSync(tmp, readFileSync(new URL("../src/shared/data.js", import.meta.url), "utf8"));
const { CATEGORIES, PRODUCTS } = await import(pathToFileURL(tmp).href);

const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const arr = (a) => "array[" + a.map(q).join(",") + "]::text[]";

let sql = `-- Dữ liệu mẫu ban đầu: 12 danh mục, ${PRODUCTS.length} bánh (ảnh Unsplash).
-- Chạy SAU schema.sql, MỘT LẦN. Muốn làm lại từ đầu: chạy dòng "truncate" bên dưới trước.
-- truncate public.products, public.categories restart identity cascade;

insert into public.categories (slug, name, grp, description, image_url, sort) values
`;
sql += CATEGORIES.map((c, i) => `  (${q(c.slug)}, ${q(c.name)}, ${q(c.group)}, ${q(c.desc)}, ${q(c.img)}, ${i})`).join(",\n");
sql += `\non conflict (slug) do nothing;\n\ninsert into public.products (id, name, category, occasions, price, old_price, description, images, featured, sort, rating, review_count, rating_dist) overriding system value values\n`;
sql += PRODUCTS.map((p, i) =>
  `  (${p.id}, ${q(p.name)}, ${q(p.cat)}, ${arr(p.occ || [])}, ${p.price}, ${p.old ?? "null"}, ${q(p.desc || "")}, ${arr([p.img])}, ${!!p.featured}, ${i}, ${p.rating}, ${p.count}, array[${(p.dist || [0, 0, 0, 0, 0]).join(",")}])`
).join(",\n");
sql += `\non conflict (id) do nothing;\n\n-- Đẩy bộ đếm id lên sau bánh cuối cùng để bánh thêm mới không trùng id\nselect setval(pg_get_serial_sequence('public.products', 'id'), (select max(id) from public.products));\n`;
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("Đã ghi supabase/seed.sql:", CATEGORIES.length, "danh mục,", PRODUCTS.length, "bánh");
