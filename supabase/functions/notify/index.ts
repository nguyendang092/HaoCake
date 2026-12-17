// Supabase Edge Function "notify": gửi thông báo đơn hàng.
//   - Báo TIỆM khi có đơn hoặc yêu cầu bánh theo mẫu mới: Telegram và/hoặc email.
//   - Gửi email cho KHÁCH (nếu khách có ghi email): xác nhận đã nhận đơn / yêu cầu,
//     và mỗi khi tiệm đổi trạng thái đơn (đã xác nhận, đang giao, hoàn tất, đã huỷ).
// Kênh nào chưa điền khoá thì bỏ qua kênh đó, không báo lỗi cho khách.
//
// Gọi bằng body { kind, code }:
//   kind "order"   — web gọi ngay sau khi khách đặt đơn (hoặc Database Webhook khi có dòng mới)
//   kind "request" — sau khi khách gửi yêu cầu bánh theo mẫu
//   kind "status"  — trang admin gọi sau khi đổi trạng thái đơn
// Không gửi trùng: "order"/"request" đánh dấu notified_at, "status" đánh dấu mailed_status trước khi gửi.
// Ai gọi hàm cũng chỉ làm được đúng một việc: gửi thông tin THẬT của đơn tới tiệm và tới email khách đã ghi, mỗi việc một lần.
//
// Email gửi qua SMTP (Gmail, Brevo…) hoặc Resend. Khoá đặt ở Supabase → Edge Functions → Secrets
// (danh sách trong supabase/functions/notify/.env.example).
import { createClient } from "jsr:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.16";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json" } });
// Ghi kết quả mọi lần gọi vào Edge Functions → notify → Logs, kể cả khi bỏ qua (để biết vì sao không có thư)
const done = (tag: string, data: Record<string, unknown>, status = 200) => {
  console.log(`[notify] ${tag}`, JSON.stringify(data));
  return json(data, status);
};

const env = (k: string) => Deno.env.get(k) ?? "";
const site = () => env("SITE_URL").replace(/\/$/, "");
const vnd = (n: number) => (n || 0).toLocaleString("vi-VN") + "đ";
const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const day = (d: string) => (d ? d.split("-").reverse().join("/") : "");

const PAY: Record<string, string> = {
  vietqr_full: "Chuyển khoản toàn bộ",
  vietqr_deposit: "Đặt cọc qua chuyển khoản",
  cod: "Trả khi nhận bánh",
};
const CANDLE = (o: any) =>
  o.candle_type === "plain" ? `${o.candle_count} nến thường` : o.candle_type === "number" ? `Nến số "${o.candle_number}"` : "";

/* =====================================================================
   TIN BÁO TIỆM (Telegram dùng HTML đơn giản, email tiệm dùng lại nội dung này)
   ===================================================================== */
function shopOrderText(o: any) {
  const lines = [
    `🎂 <b>ĐƠN MỚI ${esc(o.order_code)}</b>`,
    `${esc(o.customer_name)} · ${esc(o.phone)}`,
    `Nhận: <b>${day(o.receive_date)} ${esc(o.receive_slot)}</b> · ${o.fulfillment === "delivery" ? "Giao tận nơi" : "Nhận tại tiệm"}`,
    o.fulfillment === "delivery" ? `Địa chỉ: ${esc(o.address)} (${esc(o.zone_name)})` : "",
    "",
    ...(o.order_items || []).map((i: any) => `• ${esc(i.name)} ${i.size && i.size !== "Tiêu chuẩn" ? "(" + esc(i.size) + ")" : ""} × ${i.qty} = ${vnd(i.unit_price * i.qty)}`),
    o.cake_message ? `Lời chúc: "${esc(o.cake_message)}"` : "",
    CANDLE(o) ? `Nến: ${esc(CANDLE(o))}` : "",
    o.cutlery_sets ? `Bộ dao dĩa: ${o.cutlery_sets}` : "",
    o.note ? `Ghi chú: ${esc(o.note)}` : "",
    "",
    `Tổng: <b>${vnd(o.total)}</b> · ${PAY[o.payment_method] || o.payment_method}${o.payment_method === "vietqr_deposit" ? ` (cọc ${vnd(o.deposit_amount)})` : ""}`,
    site() ? `${site()}/#/admin/don-hang/${o.order_code}` : "",
  ];
  return lines.filter((l, i, a) => l !== "" || (a[i - 1] !== "" && i < a.length - 1)).join("\n");
}

function shopRequestText(r: any) {
  return [
    `🎨 <b>YÊU CẦU BÁNH THEO MẪU ${esc(r.request_code)}</b>`,
    `${esc(r.customer_name)} · ${esc(r.phone)}`,
    `Cần: <b>${day(r.receive_date)} ${esc(r.receive_slot)}</b> · ${r.fulfillment === "delivery" ? "Giao tận nơi" : "Nhận tại tiệm"}`,
    [r.size_text, r.flavor_text].filter(Boolean).map(esc).join(" · "),
    `“${esc(String(r.description).slice(0, 400))}”`,
    r.image_paths?.length ? `Ảnh mẫu: ${r.image_paths.length} ảnh` : "",
    r.estimate ? `Khách thấy giá tạm tính: ${vnd(r.estimate)}` : "",
    site() ? `${site()}/#/admin/banh-theo-mau` : "",
  ].filter(Boolean).join("\n");
}

/* =====================================================================
   EMAIL CHO KHÁCH — bảng màu theo DESIGN.md (xanh dương), viết bảng để hiện đúng trên Gmail, Outlook
   ===================================================================== */
const C = { primary: "#155bc4", soft: "#e3eefe", ink: "#0e2a5e", muted: "#4d6186", line: "#d6e4fa", bg: "#eef5ff", ok: "#0f7a4a", danger: "#b42318" };

function layout(title: string, intro: string, body: string, cta?: { href: string; label: string }) {
  const btn = cta && cta.href
    ? `<tr><td style="padding:8px 28px 4px"><a href="${esc(cta.href)}" style="display:inline-block;background:${C.primary};color:#fff;text-decoration:none;font-weight:bold;padding:13px 22px;border-radius:12px">${esc(cta.label)}</a></td></tr>`
    : "";
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;background:${C.bg};font-family:Arial,Helvetica,sans-serif;color:${C.ink}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid ${C.line};border-radius:20px;overflow:hidden">
  <tr><td style="background:${C.primary};padding:18px 28px;color:#fff;font-size:20px;font-weight:bold;letter-spacing:.3px">Hảo Cake</td></tr>
  <tr><td style="padding:24px 28px 6px"><h1 style="margin:0 0 8px;font-size:21px;line-height:1.35;color:${C.ink}">${esc(title)}</h1>
    <p style="margin:0;font-size:15px;line-height:1.6;color:${C.muted}">${intro}</p></td></tr>
  ${body}
  ${btn}
  <tr><td style="padding:22px 28px 26px;font-size:13px;line-height:1.6;color:${C.muted};border-top:1px solid ${C.line}">
    Cần đổi giờ nhận hay thông tin đơn? Trả lời email này hoặc nhắn tiệm qua Zalo, nhớ ghi mã đơn.<br>Email gửi tự động từ Hảo Cake.</td></tr>
</table></td></tr></table></body></html>`;
}

const row = (k: string, v: string, bold = false) =>
  `<tr><td style="padding:5px 0;color:${C.muted};font-size:14px;vertical-align:top;width:42%">${k}</td><td style="padding:5px 0;font-size:14px;text-align:right;${bold ? "font-weight:bold;" : ""}">${v}</td></tr>`;
const block = (inner: string) => `<tr><td style="padding:14px 28px 0">${inner}</td></tr>`;
const box = (inner: string, bg = C.soft) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${bg};border-radius:14px"><tr><td style="padding:14px 16px">${inner}</td></tr></table>`;

function orderLink(o: any) {
  return site() ? `${site()}/#/don-hang/${o.order_code}` : "";
}

function receiveBlock(o: any) {
  return block(box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${row("Mã đơn", `<span style="font-family:monospace;font-size:15px;color:${C.primary}">${esc(o.order_code)}</span>`, true)}
    ${row("Nhận bánh", `${day(o.receive_date)} · ${esc(o.receive_slot)}`, true)}
    ${row("Hình thức", o.fulfillment === "delivery" ? "Giao tận nơi" : "Nhận tại tiệm")}
    ${o.fulfillment === "delivery" ? row("Địa chỉ", `${esc(o.address)}<br><span style="color:${C.muted}">${esc(o.zone_name)}</span>`) : ""}
    ${row("Người nhận", `${esc(o.customer_name)} · ${esc(o.phone)}`)}
  </table>`));
}

function itemsBlock(o: any) {
  const items = (o.order_items || []).map((i: any) => row(
    `${esc(i.name)}${i.size && i.size !== "Tiêu chuẩn" ? ` <span style="color:${C.muted}">(${esc(i.size)})</span>` : ""} × ${i.qty}`,
    vnd(i.unit_price * i.qty),
  )).join("");
  const extras = [
    o.cake_message ? row("Lời chúc trên bánh", `“${esc(o.cake_message)}”`) : "",
    CANDLE(o) ? row("Nến", esc(CANDLE(o))) : "",
    o.cutlery_sets ? row("Bộ dao dĩa", String(o.cutlery_sets)) : "",
    o.note ? row("Ghi chú", esc(o.note)) : "",
  ].join("");
  return block(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">
    <tr><td colspan="2" style="padding:12px 0 4px;font-weight:bold;font-size:15px">Bánh đã đặt</td></tr>
    ${items}${extras}
    <tr><td colspan="2" style="border-top:1px solid ${C.line};height:8px"></td></tr>
    ${row("Tạm tính", vnd(o.subtotal))}
    ${o.shipping_fee ? row("Phí giao", vnd(o.shipping_fee)) : ""}
    ${o.extras_fee ? row("Nến, dao dĩa", vnd(o.extras_fee)) : ""}
    <tr><td style="padding:8px 0;font-size:16px;font-weight:bold">Tổng cộng</td><td style="padding:8px 0;font-size:18px;font-weight:bold;text-align:right;color:${C.primary}">${vnd(o.total)}</td></tr>
  </table>`);
}

function paymentBlock(o: any, bank: any) {
  if (o.status === "cancelled") return "";
  if (o.payment_method === "cod") return block(box(`<b>Thanh toán khi nhận bánh</b><br><span style="font-size:14px;color:${C.muted}">Bạn chuẩn bị ${vnd(o.total)} khi nhận bánh nhé.</span>`));
  if (["paid", "deposit_paid", "refunded"].includes(o.payment_status)) {
    const left = o.total - (o.payment_status === "deposit_paid" ? o.deposit_amount : o.total);
    return block(box(`<b style="color:${C.ok}">${o.payment_status === "deposit_paid" ? "Tiệm đã nhận tiền cọc" : "Tiệm đã nhận đủ tiền"}</b>${left > 0 ? `<br><span style="font-size:14px;color:${C.muted}">Còn lại ${vnd(left)} trả khi nhận bánh.</span>` : ""}`, "#e7f6ee"));
  }
  if (o.payment_status === "claimed") return block(box(`<b>Tiệm đang kiểm tra chuyển khoản</b><br><span style="font-size:14px;color:${C.muted}">Tiệm sẽ xác nhận khi thấy tiền về tài khoản.</span>`));
  if (!bank?.bank_account || !bank?.bank_bin) return "";
  const amount = o.deposit_amount || o.total;
  const q = new URLSearchParams({ amount: String(amount), addInfo: o.order_code, accountName: bank.bank_holder || "" });
  const qr = `https://img.vietqr.io/image/${encodeURIComponent(bank.bank_bin)}-${encodeURIComponent(bank.bank_account)}-compact2.png?${q}`;
  return block(box(`<div style="font-weight:bold;font-size:15px;margin-bottom:4px">${o.payment_method === "vietqr_deposit" ? `Chuyển khoản tiền cọc ${vnd(amount)}` : `Chuyển khoản ${vnd(amount)}`}</div>
    ${o.payment_method === "vietqr_deposit" ? `<div style="font-size:14px;color:${C.muted};margin-bottom:8px">Còn lại ${vnd(o.total - amount)} trả khi nhận bánh.</div>` : ""}
    <div style="text-align:center;margin:8px 0"><img src="${esc(qr)}" width="220" alt="Mã QR chuyển khoản ${vnd(amount)}" style="width:220px;max-width:100%;border-radius:12px;background:#fff"></div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${row("Ngân hàng", esc(bank.bank_name || bank.bank_bin))}
      ${row("Số tài khoản", `<span style="font-family:monospace">${esc(bank.bank_account)}</span>`, true)}
      ${row("Chủ tài khoản", esc(bank.bank_holder))}
      ${row("Nội dung", `<span style="font-family:monospace;color:${C.primary}">${esc(o.order_code)}</span>`, true)}
    </table>
    <div style="font-size:13px;color:${C.muted};margin-top:8px">Chuyển xong, bạn mở đơn hàng và bấm “Tôi đã chuyển khoản” để tiệm kiểm tra nhanh hơn.</div>`));
}

// Thư theo từng trạng thái. Trạng thái "making" (đang làm) không gửi để khách khỏi bị làm phiền.
const STATUS_MAIL: Record<string, { subject: string; title: string; intro: (o: any) => string }> = {
  confirmed: {
    subject: "Tiệm đã xác nhận đơn", title: "Tiệm đã xác nhận đơn của bạn",
    intro: (o) => `Hảo Cake đã nhận làm bánh cho bạn, hẹn ${o.fulfillment === "delivery" ? "giao" : "nhận"} vào <b>${day(o.receive_date)}, ${esc(o.receive_slot)}</b>.`,
  },
  delivering: {
    subject: "Bánh đang được giao", title: "Bánh đang trên đường tới bạn",
    intro: (o) => o.fulfillment === "delivery"
      ? `Shipper đang mang bánh tới ${esc(o.address)}. Bạn để ý điện thoại ${esc(o.phone)} giúp tiệm nhé.`
      : "Bánh đã sẵn sàng, bạn ghé tiệm nhận bánh nhé.",
  },
  completed: {
    subject: "Cảm ơn bạn đã đặt bánh", title: "Cảm ơn bạn đã chọn Hảo Cake",
    intro: () => "Đơn đã hoàn tất. Chúc bạn và gia đình có buổi tiệc thật vui, hẹn gặp lại bạn lần sau!",
  },
  cancelled: {
    subject: "Đơn đã huỷ", title: "Đơn hàng đã được huỷ",
    intro: (o) => `Đơn ${esc(o.order_code)} đã huỷ${o.cancel_reason ? `: <b>${esc(o.cancel_reason)}</b>` : ""}. Nếu bạn đã chuyển khoản, tiệm sẽ liên hệ để hoàn tiền.`,
  },
};

function customerOrderMail(o: any, bank: any, status?: string) {
  const s = status ? STATUS_MAIL[status] : null;
  const title = s ? s.title : "Hảo Cake đã nhận đơn của bạn";
  const intro = s ? s.intro(o) : `Cảm ơn ${esc(o.customer_name)}! Tiệm sẽ gọi hoặc nhắn xác nhận trong giờ làm việc. Bạn giữ lại email này để tra cứu đơn.`;
  const body = receiveBlock(o) + (status === "completed" || status === "cancelled" ? "" : paymentBlock(o, bank)) + itemsBlock(o);
  return {
    subject: `${s ? s.subject : "Đã nhận đơn"} ${o.order_code} – Hảo Cake`,
    html: layout(title, intro, body, { href: orderLink(o), label: "Xem đơn hàng" }),
  };
}

function customerRequestMail(r: any) {
  const body = block(box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${row("Mã yêu cầu", `<span style="font-family:monospace;font-size:15px;color:${C.primary}">${esc(r.request_code)}</span>`, true)}
    ${row("Cần bánh", `${day(r.receive_date)} · ${esc(r.receive_slot)}`, true)}
    ${row("Hình thức", r.fulfillment === "delivery" ? "Giao tận nơi" : "Nhận tại tiệm")}
    ${[r.size_text, r.flavor_text].filter(Boolean).length ? row("Bánh", [r.size_text, r.flavor_text].filter(Boolean).map(esc).join(" · ")) : ""}
    ${r.image_paths?.length ? row("Ảnh mẫu", `${r.image_paths.length} ảnh`) : ""}
    ${r.estimate ? row("Giá tạm tính", vnd(r.estimate)) : ""}
  </table>`)) + block(`<p style="margin:4px 0 0;font-size:14px;line-height:1.6;color:${C.muted}">“${esc(String(r.description).slice(0, 600))}”</p>`);
  return {
    subject: `Đã nhận yêu cầu ${r.request_code} – Hảo Cake`,
    html: layout("Tiệm đã nhận yêu cầu bánh theo mẫu", `Cảm ơn ${esc(r.customer_name)}! Tiệm xem ảnh mẫu và báo giá cho bạn sớm nhất, qua điện thoại hoặc Zalo.`,
      body, { href: site() ? `${site()}/#/don-hang/${r.request_code}` : "", label: "Theo dõi yêu cầu" }),
  };
}

/* =====================================================================
   KÊNH GỬI
   ===================================================================== */
async function telegram(html: string) {
  const token = env("TELEGRAM_BOT_TOKEN"), chat = env("TELEGRAM_CHAT_ID");
  if (!token || !chat) return "telegram: chưa cấu hình";
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: html, parse_mode: "HTML", disable_web_page_preview: true }),
  });
  return r.ok ? "telegram: đã gửi" : `telegram: lỗi ${r.status} ${await r.text()}`;
}

// SMTP (ưu tiên) hoặc Resend. Supabase chặn cổng 25 và 587 với Edge Function, nên Gmail dùng cổng 465.
let transport: any = null;
async function sendMail(to: string, subject: string, html: string, replyTo?: string) {
  if (!to) return "email: không có người nhận";
  const from = env("SMTP_FROM") || env("NOTIFY_EMAIL_FROM") || "Hảo Cake <onboarding@resend.dev>";
  if (env("SMTP_HOST") && env("SMTP_USER") && env("SMTP_PASS")) {
    const port = Number(env("SMTP_PORT") || 465);
    transport ??= nodemailer.createTransport({
      host: env("SMTP_HOST"), port, secure: port === 465,
      auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS").replace(/\s/g, "") },
    });
    try {
      await transport.sendMail({ from, to, subject, html, ...(replyTo ? { replyTo } : {}) });
      return `email ${to}: đã gửi (SMTP)`;
    } catch (e) {
      return `email ${to}: lỗi SMTP ${(e as Error).message}`;
    }
  }
  const key = env("RESEND_API_KEY");
  if (!key) return "email: chưa cấu hình SMTP hay Resend";
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  return r.ok ? `email ${to}: đã gửi (Resend)` : `email ${to}: lỗi Resend ${r.status} ${await r.text()}`;
}

const shopHtml = (text: string) =>
  `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:${C.ink}">${text.replace(/\n/g, "<br>")}</div>`;
// Khách trả lời email thì thư về hộp thư của tiệm
const shopReplyTo = () => env("NOTIFY_EMAIL_TO").split(",")[0]?.trim() || undefined;

/* =====================================================================
   XỬ LÝ
   ===================================================================== */
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "POST only" }, 405);

  const body = await req.json().catch(() => ({}));
  // Database Webhook: { type: "INSERT", table: "orders", record: {...} }
  let kind = body.kind as string, code = body.code as string;
  if (body.record && body.table) {
    kind = body.table === "orders" ? "order" : body.table === "custom_cake_requests" ? "request" : "";
    code = body.record.order_code ?? body.record.request_code;
  }
  code = String(code ?? "").toUpperCase().trim();
  if (!code || !/^(HCK_\d{6}_\d{3,6}|HC[A-Z0-9]{6,14}|YC[A-Z0-9]{6,14})$/.test(code) || !["order", "request", "status"].includes(kind)) {
    return done(`${kind} ${code}`, { ok: false, error: "Mã đơn không đúng dạng (bản hàm cũ? deploy lại notify)" }, 400);
  }

  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  const bank = async () => (await db.from("store_settings").select("bank_bin, bank_name, bank_account, bank_holder").eq("id", 1).maybeSingle()).data;

  /* ---- Tiệm đổi trạng thái: báo khách một lần cho mỗi trạng thái ---- */
  if (kind === "status") {
    const { data: cur } = await db.from("orders").select("status, mailed_status, email").eq("order_code", code).maybeSingle();
    if (!cur) return done(`status ${code}`, { ok: true, skipped: "không có đơn này" });
    if (!cur.email || !STATUS_MAIL[cur.status] || cur.mailed_status === cur.status) return done(`status ${code}`, { ok: true, skipped: !cur.email ? "đơn không có email" : cur.mailed_status === cur.status ? `đã gửi thư "${cur.status}" trước đó` : `trạng thái "${cur.status}" không gửi thư` });
    // Đánh dấu trước rồi mới gửi: bấm hai lần hay gọi cùng lúc chỉ một thư đi
    const q = db.from("orders").update({ mailed_status: cur.status }).eq("order_code", code).eq("status", cur.status);
    const { data: o, error } = await (cur.mailed_status === null ? q.is("mailed_status", null) : q.eq("mailed_status", cur.mailed_status))
      .select("*, order_items(*)").maybeSingle();
    if (error) return done(`status ${code}`, { ok: false, error: error.message }, 500);
    if (!o) return done(`status ${code}`, { ok: true, skipped: "đã gửi trước đó" });
    const m = customerOrderMail(o, await bank(), o.status);
    const sent = [await sendMail(o.email, m.subject, m.html, shopReplyTo())];
    // Gửi không được thì bỏ đánh dấu, lần đổi trạng thái sau (hoặc gọi lại) còn gửi được
    if (!sent[0].includes("đã gửi")) await db.from("orders").update({ mailed_status: cur.mailed_status }).eq("order_code", code).eq("mailed_status", o.status);
    return done(`status ${code} ${o.status}`, { ok: true, sent });
  }

  /* ---- Đơn / yêu cầu mới: báo tiệm và gửi thư xác nhận cho khách, một lần ---- */
  const table = kind === "order" ? "orders" : "custom_cake_requests";
  const col = kind === "order" ? "order_code" : "request_code";
  const { data: rowData, error } = await db.from(table)
    .update({ notified_at: new Date().toISOString() })
    .eq(col, code).is("notified_at", null)
    .select(kind === "order" ? "*, order_items(*)" : "*")
    .maybeSingle();
  if (error) return done(`${kind} ${code}`, { ok: false, error: error.message }, 500);
  if (!rowData) return done(`${kind} ${code}`, { ok: true, skipped: "đã báo trước đó hoặc không có đơn này" });
  const r = rowData as any;

  const text = kind === "order" ? shopOrderText(r) : shopRequestText(r);
  const shopSubject = kind === "order" ? `Đơn mới ${code} – ${r.customer_name}` : `Yêu cầu bánh theo mẫu ${code}`;
  const jobs: Promise<string>[] = [telegram(text)];
  if (env("NOTIFY_EMAIL_TO")) jobs.push(sendMail(env("NOTIFY_EMAIL_TO"), shopSubject, shopHtml(text), r.email || undefined));
  if (r.email) {
    const m = kind === "order" ? customerOrderMail(r, await bank()) : customerRequestMail(r);
    jobs.push(sendMail(r.email, m.subject, m.html, shopReplyTo()));
  }
  const sent = (await Promise.allSettled(jobs)).map((s) => (s.status === "fulfilled" ? s.value : String(s.reason)));
  if (!r.email) sent.push("khách không ghi email, chỉ báo tiệm");
  // Không kênh nào gửi được (thường do chưa khai Secrets) thì bỏ đánh dấu để gọi lại còn gửi
  if (!sent.some((x) => x.includes("đã gửi"))) await db.from(table).update({ notified_at: null }).eq(col, code);
  return done(`${kind} ${code}`, { ok: true, sent });
});
