import React, { useEffect, useState } from "react";
import { Icon, Logo, Img, Stars, Doodle, Loader } from "../shared/ui";
import { IMG, SHOP } from "../shared/data";
import { validateLogin, validateRegister, validEmail, strength } from "../shared/auth";
import { account, useAccount, googleEnabled } from "../shared/account";
import { Link, replace, go } from "../router";

/* Trang đăng nhập / đăng ký của website.
   Một khung, hai chế độ: đổi chế độ thì form trượt đổi tại chỗ, ảnh vòm bên trái đổi bánh, địa chỉ
   đổi theo (#/dang-nhap, #/dang-ky) mà không tải lại trang. */

const COPY = {
  login: {
    greet: "Chào mừng trở lại",
    title: "Đăng nhập tài khoản",
    sub: "Xem lại đơn đã đặt, đặt lại bánh quen chỉ với một chạm.",
    img: IMG.weddingNaked,
    perk: { icon: "truck", t: "Theo dõi đơn hàng", d: "Biết bánh đang tới đâu" },
  },
  register: {
    greet: "Rất vui được làm quen",
    title: "Tạo tài khoản mới",
    sub: "Chỉ mất 30 giây. Lưu địa chỉ giao bánh, tích điểm cho mỗi đơn.",
    img: IMG.pink,
    perk: { icon: "gift", t: "Giảm 10% đơn đầu tiên", d: "Dành cho thành viên mới" },
  },
};

/* ---------- Ô nhập có nhãn, câu gợi ý, câu lỗi ---------- */
function Field({ id, label, optional, aside, error, hint, children }) {
  return (
    <div className="grid gap-1.5 content-start">
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-medium text-[var(--hc-ink)]">
          {label}
          {optional && <span className="font-normal text-[var(--hc-muted)]"> (không bắt buộc)</span>}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={id + "-err"} className="text-[13px] text-[var(--hc-danger)] flex items-start gap-1.5 auth-msg">
          <Icon name="x" size={14} strokeWidth={2.4} className="mt-0.5 shrink-0" />{error}
        </p>
      ) : hint ? (
        <p className="text-[13px] text-[var(--hc-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

function PasswordInput({ id, value, onChange, error, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input
        id={id} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete} placeholder={placeholder}
        aria-invalid={!!error} aria-describedby={error ? id + "-err" : undefined}
        className={"field h-12 pr-12 " + (error ? "border-[var(--hc-danger)]" : "")}
      />
      <button
        type="button" onClick={() => setShow((v) => !v)}
        className="absolute right-1 top-1 w-10 h-10 grid place-items-center rounded-lg text-[var(--hc-muted)] hover:text-[var(--hc-primary)] hover:bg-[var(--hc-primary-soft)] transition-colors"
        aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={show}
      >
        <Icon name={show ? "eyeOff" : "eye"} size={19} />
      </button>
    </span>
  );
}

function StrengthMeter({ pw }) {
  const s = strength(pw);
  const color = { danger: "var(--hc-danger)", warning: "var(--hc-warning)", success: "var(--hc-success)" }[s.tone];
  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex-1 grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className="h-1.5 rounded-full bg-[var(--hc-line)] overflow-hidden">
            <span className="block h-full rounded-full origin-left transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]" style={{ background: color, transform: `scaleX(${i <= s.score ? 1 : 0})` }} />
          </span>
        ))}
      </div>
      <span className="text-[13px] w-[72px] text-right font-medium" style={{ color: color || "var(--hc-muted)" }}>
        {s.label || "8+ ký tự"}
      </span>
    </div>
  );
}

/* Nút gạt hai chế độ: viên nền trượt theo mục đang chọn */
function ModeSwitch({ mode, onChange }) {
  const items = [["login", "Đăng nhập"], ["register", "Đăng ký"]];
  return (
    <div role="tablist" aria-label="Chọn đăng nhập hoặc đăng ký" className="relative grid grid-cols-2 p-1 rounded-2xl bg-[var(--hc-primary-soft)]">
      <span
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white shadow-[0_6px_16px_-8px_rgba(21,91,196,.6)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ transform: mode === "register" ? "translateX(100%)" : "none" }}
      />
      {items.map(([m, label]) => (
        <button
          key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => onChange(m)}
          className={"relative h-11 rounded-xl text-[15px] font-semibold transition-colors duration-300 " + (mode === m ? "text-[var(--hc-primary)]" : "text-[var(--hc-muted)] hover:text-[var(--hc-ink)]")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function GoogleButton({ onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="btn btn-lg w-full bg-white border border-[var(--hc-line)] text-[var(--hc-ink)] hover:border-[#9cc0f2] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-16px_rgba(21,91,196,.6)]">
      <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
      Tiếp tục với Google
    </button>
  );
}

/* ---------- Cột trái: ảnh bánh trong khung vòm, thẻ kính trôi nhẹ quanh vòm ---------- */
function Showcase({ mode }) {
  const perk = COPY[mode].perk;
  return (
    <div className="relative h-[600px] xl:h-[640px] select-none" aria-hidden="true">
      {/* Quầng sáng sau vòm và một đường vòm mảnh lệch ra sau, như bóng của tủ kính */}
      <div className="absolute left-[2%] top-[18%] w-[78%] aspect-square rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.95)_0%,rgba(255,255,255,0)_68%)]" />
      <div className="absolute left-[calc(14%+36px)] top-6 bottom-8 w-[min(400px,68%)] rounded-t-[999px] rounded-b-[40px] border-[1.5px] border-white/90" />

      {/* Khung vòm như tủ kính bánh */}
      <div className="absolute left-[14%] top-14 bottom-0 w-[min(400px,68%)] glass rounded-t-[999px] rounded-b-[40px] p-3">
        <div className="relative h-full rounded-t-[999px] rounded-b-[30px] overflow-hidden">
          {["login", "register"].map((m) => (
            <Img
              key={m} src={COPY[m].img} alt=""
              className={"absolute inset-0 w-full h-full transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] " + (m === mode ? "opacity-100 scale-100" : "opacity-0 scale-[1.04]")}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0e2a5e]/35 to-transparent" />
        </div>
      </div>

      {/* Thẻ đánh giá */}
      <div className="absolute right-0 top-28 auth-float">
        <div className="glass rounded-2xl p-4 flex items-center gap-3 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1">
          <div className="flex -space-x-2.5">
            {[["MK", "#dbeafe"], ["HY", "#fce7f3"], ["QB", "#dcfce7"]].map(([t, bg]) => (
              <span key={t} className="w-9 h-9 rounded-full border-2 border-white grid place-items-center text-[12px] font-bold text-[var(--hc-ink)]" style={{ background: bg }}>{t}</span>
            ))}
          </div>
          <div>
            <div className="flex items-center gap-1.5"><span className="text-[16px] font-bold text-[var(--hc-ink)] tabular-nums">4,9</span><Stars value={4.9} size={13} /></div>
            <div className="text-[13px] text-[var(--hc-muted)]">1.240 khách đã đánh giá</div>
          </div>
        </div>
      </div>

      {/* Thẻ quyền lợi: đổi theo chế độ */}
      <div className="absolute left-0 bottom-24 auth-float auth-float-2">
        <div key={mode} className="glass rounded-2xl p-3.5 pr-5 flex items-center gap-3 auth-swap transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1">
          <span className="w-11 h-11 rounded-xl bg-[var(--hc-primary)] text-white grid place-items-center"><Icon name={perk.icon} size={21} /></span>
          <div>
            <div className="text-[15px] font-semibold text-[var(--hc-ink)]">{perk.t}</div>
            <div className="text-[13px] text-[var(--hc-muted)]">{perk.d}</div>
          </div>
        </div>
      </div>

      <div className="absolute right-[6%] bottom-6 auth-float auth-float-3">
        <span className="glass rounded-full px-5 h-12 inline-flex items-center gap-2 font-script text-[24px] text-[var(--hc-primary)]">
          Happy Day! <Doodle size={20} />
        </span>
      </div>
      <Doodle className="absolute right-[18%] top-6 text-white" size={34} />
      <Doodle className="absolute left-[6%] top-[46%] text-[var(--hc-primary)] opacity-40" size={22} />
    </div>
  );
}

/* Màn hẹp: dải ảnh ngắn thay cho khung vòm */
function MiniHero({ mode }) {
  return (
    <div className="lg:hidden relative h-36 sm:h-44 rounded-3xl overflow-hidden glass p-1.5">
      <div className="relative h-full rounded-[20px] overflow-hidden">
        <Img key={mode} src={COPY[mode].img} alt="" className="absolute inset-0 w-full h-full auth-swap" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e2a5e]/90 via-[#0e2a5e]/80 to-[#0e2a5e]/45" />
        <div className="relative h-full flex flex-col justify-center px-5 [text-shadow:0_1px_12px_rgba(14,42,94,.6)]">
          <div className="font-logo text-[34px] sm:text-[40px] leading-none text-white">Hảo Cake</div>
          <div className="font-script text-[20px] sm:text-[22px] text-white mt-1">Ngọt ngào từng khoảnh khắc</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Thông báo trong form: lỗi chung, đã gửi email ---------- */
function Notice({ tone = "danger", icon, children }) {
  const cls = tone === "danger"
    ? "bg-[var(--hc-danger-bg)] text-[var(--hc-danger)]"
    : "bg-[var(--hc-primary-soft)] text-[var(--hc-ink)]";
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={"auth-msg rounded-xl px-4 py-3 text-[14px] flex gap-2.5 " + cls}>
      <Icon name={icon || (tone === "danger" ? "alert" : "check")} size={18} className={"mt-0.5 shrink-0 " + (tone === "danger" ? "" : "text-[var(--hc-primary)]")} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/* ---------- Màn sau khi gửi thành công ---------- */
function Result({ icon = "check", script, title, children, actions }) {
  return (
    <div className="text-center py-4 auth-swap">
      <div className="relative w-24 h-24 mx-auto">
        <span className="absolute inset-0 rounded-full bg-[var(--hc-primary)] opacity-15 auth-ring" />
        <span className="relative w-24 h-24 rounded-full bg-[var(--hc-primary)] text-white grid place-items-center shadow-[0_14px_28px_-12px_rgba(21,91,196,.9)]">
          <Icon name={icon} size={icon === "check" ? 44 : 38} strokeWidth={icon === "check" ? 2.6 : 2} />
        </span>
      </div>
      <div className="font-script text-[26px] text-[var(--hc-primary)] mt-7">{script}</div>
      <h2 className="text-[24px] font-bold text-[var(--hc-ink)] mt-1">{title}</h2>
      <div className="text-[15px] mt-2 max-w-sm mx-auto">{children}</div>
      <div className="grid gap-2.5 mt-7">{actions}</div>
    </div>
  );
}

const firstName = (n = "") => n.trim().split(/\s+/).pop();

/* ---------- Đã đăng nhập: thông tin tài khoản ---------- */
export function AccountCard({ user }) {
  const [f, setF] = useState({ name: user.name, phone: user.phone });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState(null);
  const dirty = f.name !== user.name || f.phone !== user.phone;
  const save = async (e) => {
    e.preventDefault();
    const err = validateRegister({ name: f.name, phone: f.phone, email: user.email, password: "xxxxxxxx", agree: true });
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy("save"); setMsg(null);
    try { await account.update(f); setMsg({ tone: "ok", t: "Đã lưu thông tin" }); }
    catch (x) { setMsg({ tone: "danger", t: x.message }); }
    setBusy("");
  };
  const out = async () => { setBusy("out"); await account.signOut(); go("/dang-nhap"); };
  return (
    <div className="auth-swap">
      <div className="flex items-center gap-4">
        <span className="w-16 h-16 rounded-full bg-[var(--hc-primary)] text-white grid place-items-center text-[26px] font-bold shrink-0 shadow-[0_14px_28px_-14px_rgba(21,91,196,.9)]" aria-hidden="true">
          {(user.name || "?").trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <div className="font-script text-[22px] text-[var(--hc-primary)] leading-none">Xin chào, {firstName(user.name)}!</div>
          <h1 id="auth-title" className="text-[22px] font-bold text-[var(--hc-ink)] mt-1 truncate">Tài khoản của bạn</h1>
          <p className="text-[14px] text-[var(--hc-muted)] truncate">{user.email}</p>
        </div>
      </div>

      <form onSubmit={save} noValidate className="grid gap-4 mt-7">
        <Field id="acc-name" label="Họ và tên" error={errors.name}>
          <input id="acc-name" className={"field h-12 " + (errors.name ? "border-[var(--hc-danger)]" : "")} aria-invalid={!!errors.name} value={f.name} onChange={(e) => { setF({ ...f, name: e.target.value }); setMsg(null); }} autoComplete="name" />
        </Field>
        <Field id="acc-phone" label="Số điện thoại" hint="Tiệm gọi số này để xác nhận đơn" error={errors.phone}>
          <input id="acc-phone" className={"field h-12 " + (errors.phone ? "border-[var(--hc-danger)]" : "")} aria-invalid={!!errors.phone} value={f.phone} onChange={(e) => { setF({ ...f, phone: e.target.value }); setMsg(null); }} inputMode="tel" autoComplete="tel" placeholder="0912 345 678" />
        </Field>
        {msg && <Notice tone={msg.tone}>{msg.t}</Notice>}
        <button className="btn btn-primary btn-lg w-full" disabled={!dirty || !!busy} aria-busy={busy === "save"}><span>Lưu thay đổi</span></button>
      </form>

      <div className="grid sm:grid-cols-2 gap-2.5 mt-3">
        <Link to="/danh-muc" className="btn btn-soft btn-lg">Chọn bánh <Icon name="right" size={18} /></Link>
        <button type="button" onClick={out} disabled={!!busy} aria-busy={busy === "out"} className="btn btn-ghost btn-lg"><Icon name="logout" size={18} /><span>Đăng xuất</span></button>
      </div>
      <DeleteAccount />
    </div>
  );
}

/* ---------- Xoá tài khoản: bấm hai lần, lần hai mới xoá thật ---------- */
export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const del = async () => {
    setBusy(true); setErr("");
    try { await account.deleteAccount(); go("/xoa-tai-khoan?xong"); }
    catch (x) { setErr(x.message); setBusy(false); }
  };
  if (!open)
    return (
      <div className="mt-6 pt-4 border-t border-[var(--hc-line)] text-center">
        <button type="button" onClick={() => setOpen(true)} className="h-10 px-2 text-[13px] font-semibold text-[var(--hc-muted)] hover:text-[var(--hc-danger)]">Xoá tài khoản</button>
      </div>
    );
  return (
    <div className="mt-6 rounded-2xl border border-[var(--hc-danger)]/30 bg-[var(--hc-danger-bg)] p-4 auth-msg" role="region" aria-label="Xoá tài khoản">
      <h2 className="text-[15px] font-semibold text-[var(--hc-danger)] flex items-center gap-2"><Icon name="alert" size={18} />Xoá vĩnh viễn tài khoản?</h2>
      <ul className="text-[13px] text-[var(--hc-ink)] mt-2 grid gap-1 list-disc pl-5">
        <li>Tên, số điện thoại, email và mật khẩu đăng nhập bị xoá ngay, không khôi phục được.</li>
        <li>Đơn đã đặt vẫn được tiệm lưu để giao bánh và đối soát. Bạn vẫn tra cứu được bằng mã đơn và số điện thoại.</li>
      </ul>
      {err && <p role="alert" className="text-[13px] text-[var(--hc-danger)] mt-2">{err}</p>}
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button type="button" onClick={() => { setOpen(false); setErr(""); }} disabled={busy} className="btn btn-ghost bg-white h-11">Giữ lại</button>
        <button type="button" onClick={del} disabled={busy} aria-busy={busy} className="btn h-11 bg-[var(--hc-danger)] text-white hover:brightness-95"><span>Xoá vĩnh viễn</span></button>
      </div>
    </div>
  );
}

/* ---------- Đặt mật khẩu mới (mở từ link trong email) ---------- */
function ResetForm({ user }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  if (!user)
    return (
      <Result icon="lock" script="Ôi, link đã cũ" title="Link đặt lại không còn dùng được"
        actions={<Link to="/dang-nhap" className="btn btn-primary btn-lg w-full">Gửi lại link <Icon name="right" size={18} /></Link>}>
        Link chỉ dùng được một lần và hết hạn sau 1 giờ. Bấm Quên mật khẩu ở trang đăng nhập để nhận link mới.
      </Result>
    );
  if (done)
    return (
      <Result script="Xong rồi!" title="Đã đổi mật khẩu"
        actions={<Link to="/danh-muc" className="btn btn-primary btn-lg w-full">Tiếp tục chọn bánh <Icon name="right" size={18} /></Link>}>
        Lần sau bạn đăng nhập bằng mật khẩu mới nhé.
      </Result>
    );
  const submit = async (e) => {
    e.preventDefault();
    if (pw.length < 8) { setErr("Mật khẩu cần ít nhất 8 ký tự"); document.getElementById("reset-pw")?.focus(); return; }
    setBusy(true); setErr("");
    try { await account.setPassword(pw); setDone(true); } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <div className="auth-swap">
      <div className="font-script text-[24px] text-[var(--hc-primary)] leading-none">Gần xong rồi</div>
      <h1 id="auth-title" className="text-[26px] font-bold text-[var(--hc-ink)] mt-2">Đặt mật khẩu mới</h1>
      <p className="text-[15px] mt-2">Cho tài khoản <strong className="font-semibold text-[var(--hc-ink)]">{user.email}</strong></p>
      <form onSubmit={submit} noValidate className="grid gap-4 mt-6">
        <Field id="reset-pw" label="Mật khẩu mới" error={err}>
          <PasswordInput id="reset-pw" value={pw} onChange={(v) => { setPw(v); setErr(""); }} error={err} autoComplete="new-password" placeholder="Ít nhất 8 ký tự" />
          <StrengthMeter pw={pw} />
        </Field>
        <button className="btn btn-primary btn-lg w-full mt-1" disabled={busy} aria-busy={busy}><span>Lưu mật khẩu mới</span></button>
      </form>
    </div>
  );
}

/* ---------- Quên mật khẩu: gửi link qua email ---------- */
function Forgot({ email: initialEmail }) {
  const [email, setEmail] = useState(validEmail(initialEmail) ? initialEmail.trim() : "");
  const [state, setState] = useState({ busy: false, sent: "", err: "" });
  const send = async () => {
    if (!validEmail(email)) { setState({ busy: false, sent: "", err: "Nhập email bạn đã dùng khi đăng ký" }); document.getElementById("forgot-email")?.focus(); return; }
    setState({ busy: true, sent: "", err: "" });
    try { await account.forgot(email); setState({ busy: false, sent: email.trim(), err: "" }); }
    catch (x) { setState({ busy: false, sent: "", err: x.message }); }
  };
  return (
    <div className="auth-msg rounded-2xl bg-[var(--hc-primary-soft)] p-4 grid gap-3">
      {state.sent ? (
        <p className="text-[14px] text-[var(--hc-ink)] flex gap-2.5" role="status">
          <Icon name="inbox" size={18} className="text-[var(--hc-primary)] mt-0.5 shrink-0" />
          <span>Đã gửi link đặt lại mật khẩu tới <strong className="font-semibold">{state.sent}</strong>. Mở email và bấm link trong vòng 1 giờ. Không thấy thì xem thư mục Spam.</span>
        </p>
      ) : (
        <>
          <p className="text-[14px] text-[var(--hc-ink)]">Nhập email đăng ký, tiệm gửi link để bạn đặt mật khẩu mới.</p>
          <div className="flex gap-2">
            <input id="forgot-email" type="email" className={"field h-11 flex-1 min-w-0 " + (state.err ? "border-[var(--hc-danger)]" : "")} aria-label="Email nhận link đặt lại" aria-invalid={!!state.err}
              value={email} onChange={(e) => { setEmail(e.target.value); setState((s) => ({ ...s, err: "" })); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(); } }} placeholder="ten@email.com" autoComplete="email" />
            <button type="button" onClick={send} disabled={state.busy} aria-busy={state.busy} className="btn btn-primary h-11"><span>Gửi link</span></button>
          </div>
          {state.err && <p className="text-[13px] text-[var(--hc-danger)] auth-msg">{state.err}</p>}
        </>
      )}
      <p className="text-[13px] text-[var(--hc-muted)]">Vẫn không vào được? Gọi <a href={"tel:" + SHOP.tel} className="font-semibold text-[var(--hc-primary)] ul-link tabular-nums">{SHOP.phone}</a>.</p>
    </div>
  );
}

/* ---------- Trang ---------- */
// initial: login | register | reset (đặt mật khẩu mới) | account (tài khoản)
export default function AuthPage({ initial = "login" }) {
  const me = useAccount();
  const [mode, setMode] = useState(initial === "register" ? "register" : "login");
  const [f, setF] = useState({ id: "", password: "", name: "", phone: "", email: "", newPassword: "", agree: false });
  const [errors, setErrors] = useState({});
  const [formErr, setFormErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null); // "login" | "register" | "confirm"
  const [forgot, setForgot] = useState(false);
  const [google, setGoogle] = useState(false);
  const c = COPY[mode];
  useEffect(() => { googleEnabled().then(setGoogle); }, []);
  // Mở trang bằng địa chỉ khác (nút quay lại, liên kết) thì theo địa chỉ đó
  useEffect(() => {
    const m = initial === "register" ? "register" : "login";
    if (m !== mode) { setMode(m); setErrors({}); setForgot(false); }
    setDone(null); setFormErr(null);
  }, [initial]);

  const set = (k) => (v) => {
    setF((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
    setFormErr(null);
  };

  const switchMode = (m) => {
    if (m === mode) return;
    setMode(m); setErrors({}); setDone(null); setForgot(false); setFormErr(null);
    replace(m === "login" ? "/dang-nhap" : "/dang-ky"); // form đổi tại chỗ, không chạy hiệu ứng chuyển trang
  };

  const submit = async (e) => {
    e.preventDefault();
    const err = mode === "login"
      ? validateLogin({ id: f.id, password: f.password })
      : validateRegister({ name: f.name, phone: f.phone, email: f.email, password: f.newPassword, agree: f.agree });
    setErrors(err);
    setFormErr(null);
    const first = Object.keys(err)[0];
    if (first) {
      const id = mode === "register" && first === "password" ? "newPassword" : first;
      document.getElementById("auth-" + id)?.focus();
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") {
        await account.signIn(f.id, f.password);
        setDone("login");
      } else {
        const r = await account.signUp({ name: f.name, phone: f.phone, email: f.email, password: f.newPassword });
        setDone(r.needConfirm ? "confirm" : "register");
      }
    } catch (x) {
      // Lỗi gắn được vào một ô thì hiện dưới ô đó, còn lại hiện thành khung trên nút
      const field = mode === "register" && (x.field === "email" || x.field === "password") ? x.field : null;
      if (field) { setErrors({ [field]: x.message }); document.getElementById("auth-" + (field === "password" ? "newPassword" : field))?.focus(); }
      else setFormErr({ text: x.message, unconfirmed: x.unconfirmed });
    }
    setBusy(false);
  };

  const resend = async () => {
    const email = mode === "login" ? f.id : f.email;
    setBusy(true);
    try { await account.resend(email); setFormErr({ text: "Đã gửi lại email kích hoạt tới " + email.trim() + ".", ok: true }); }
    catch (x) { setFormErr({ text: x.message }); }
    setBusy(false);
  };

  const loginGoogle = async () => {
    setBusy(true);
    try { await account.google(); } catch (x) { setFormErr({ text: x.message }); setBusy(false); }
  };

  const inputCls = (k) => "field h-12 " + (errors[k] ? "border-[var(--hc-danger)]" : "");
  const aria = (k) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? "auth-" + k + "-err" : undefined });

  // Phần trong khung kính
  let body;
  if (!me.ready) body = <Loader label="Đang kiểm tra tài khoản" className="py-16" />;
  else if (done === "login") body = (
    <Result script={"Xin chào" + (me.user ? ", " + firstName(me.user.name) : "") + "!"} title="Đăng nhập thành công"
      actions={<><Link to="/danh-muc" className="btn btn-primary btn-lg w-full">Tiếp tục chọn bánh <Icon name="right" size={18} /></Link><Link to="/tai-khoan" className="btn btn-ghost btn-lg w-full">Xem tài khoản</Link></>}>
      Giỏ hàng và thông tin giao bánh của bạn đã sẵn sàng.
    </Result>
  );
  else if (done === "register") body = (
    <Result script="Chào mừng thành viên mới!" title="Tạo tài khoản thành công"
      actions={<><Link to="/danh-muc" className="btn btn-primary btn-lg w-full">Bắt đầu chọn bánh <Icon name="right" size={18} /></Link><Link to="/" className="btn btn-ghost btn-lg w-full">Về trang chủ</Link></>}>
      Từ giờ đặt bánh nhanh hơn, không phải nhập lại tên và số điện thoại.
    </Result>
  );
  else if (done === "confirm") body = (
    <Result icon="inbox" script="Sắp xong rồi!" title="Kiểm tra hộp thư của bạn"
      actions={<>
        <button type="button" onClick={() => switchMode("login")} className="btn btn-primary btn-lg w-full">Đã kích hoạt, đăng nhập <Icon name="right" size={18} /></button>
        <button type="button" onClick={resend} disabled={busy} aria-busy={busy} className="btn btn-ghost btn-lg w-full"><span>Gửi lại email</span></button>
        {formErr && <Notice tone={formErr.ok ? "ok" : "danger"}>{formErr.text}</Notice>}
      </>}>
      Tiệm đã gửi link kích hoạt tới <strong className="font-semibold text-[var(--hc-ink)] break-all">{f.email.trim()}</strong>. Bấm link trong email là tài khoản dùng được ngay. Không thấy thì xem thư mục Spam.
    </Result>
  );
  else if (initial === "reset") body = <ResetForm user={me.user} />;
  else if (me.user) body = <AccountCard key={me.user.id} user={me.user} />;
  else body = (
    <>
      <ModeSwitch mode={mode} onChange={switchMode} />

      <div key={mode} className="auth-swap">
        <div className="font-script text-[24px] text-[var(--hc-primary)] mt-7 leading-none">{c.greet}</div>
        <h1 id="auth-title" className="text-[26px] sm:text-[28px] font-bold text-[var(--hc-ink)] mt-2 leading-tight">{c.title}</h1>
        <p className="text-[15px] mt-2">{c.sub}</p>

        {mode === "register" && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4 text-[13px] font-medium text-[var(--hc-ink)]">
            {["Tích điểm mỗi đơn", "Quà sinh nhật", "Lưu địa chỉ giao"].map((t) => (
              <li key={t} className="flex items-center gap-1.5"><Icon name="check" size={15} strokeWidth={2.4} className="text-[var(--hc-success)]" />{t}</li>
            ))}
          </ul>
        )}

        <form onSubmit={submit} noValidate className="grid gap-4 mt-6">
          {mode === "login" ? (
            <>
              <Field id="auth-id" label="Email" error={errors.id}>
                <input id="auth-id" type="email" className={inputCls("id")} {...aria("id")} value={f.id} onChange={(e) => set("id")(e.target.value)} autoComplete="username" inputMode="email" placeholder="ten@email.com" />
              </Field>
              <Field
                id="auth-password" label="Mật khẩu" error={errors.password}
                aside={<button type="button" onClick={() => setForgot((v) => !v)} aria-expanded={forgot} className="ul-link text-[13px] font-semibold text-[var(--hc-primary)] py-1">Quên mật khẩu?</button>}
              >
                <PasswordInput id="auth-password" value={f.password} onChange={set("password")} error={errors.password} autoComplete="current-password" placeholder="Nhập mật khẩu" />
              </Field>
              {forgot && <Forgot email={f.id} />}
            </>
          ) : (
            <>
              <Field id="auth-name" label="Họ và tên" error={errors.name}>
                <input id="auth-name" className={inputCls("name")} {...aria("name")} value={f.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" placeholder="Nguyễn Thị Phương Thảo" />
              </Field>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field id="auth-email" label="Email" error={errors.email}>
                  <input id="auth-email" type="email" className={inputCls("email")} {...aria("email")} value={f.email} onChange={(e) => set("email")(e.target.value)} autoComplete="email" inputMode="email" placeholder="ten@email.com" />
                </Field>
                <Field id="auth-phone" label="Số điện thoại" error={errors.phone}>
                  <input id="auth-phone" className={inputCls("phone")} {...aria("phone")} value={f.phone} onChange={(e) => set("phone")(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="0912 345 678" />
                </Field>
              </div>
              <Field id="auth-newPassword" label="Mật khẩu" error={errors.password}>
                <PasswordInput id="auth-newPassword" value={f.newPassword} onChange={(v) => { set("newPassword")(v); if (errors.password) setErrors((e) => ({ ...e, password: undefined })); }} error={errors.password} autoComplete="new-password" placeholder="Ít nhất 8 ký tự" />
                <StrengthMeter pw={f.newPassword} />
              </Field>
              <div>
                <label className="flex items-start gap-3 min-h-[44px] py-1 cursor-pointer text-[14px]">
                  <input
                    id="auth-agree" type="checkbox" checked={f.agree} onChange={(e) => set("agree")(e.target.checked)}
                    aria-invalid={!!errors.agree} aria-describedby={errors.agree ? "auth-agree-err" : undefined}
                    className="mt-0.5 w-5 h-5 shrink-0 rounded accent-[#155bc4] cursor-pointer"
                  />
                  <span>Tôi đồng ý với <a href="#/chinh-sach-bao-mat" target="_blank" rel="noopener" className="font-semibold text-[var(--hc-primary)] ul-link">Chính sách quyền riêng tư</a> của Hảo Cake.</span>
                </label>
                {errors.agree && <p id="auth-agree-err" className="text-[13px] text-[var(--hc-danger)] flex items-start gap-1.5 auth-msg"><Icon name="x" size={14} strokeWidth={2.4} className="mt-0.5 shrink-0" />{errors.agree}</p>}
              </div>
            </>
          )}

          {formErr && (
            <Notice tone={formErr.ok ? "ok" : "danger"}>
              {formErr.text}
              {formErr.unconfirmed && <> <button type="button" onClick={resend} className="ul-link font-semibold">Gửi lại email kích hoạt</button></>}
              {!formErr.ok && !formErr.unconfirmed && mode === "login" && formErr.text.startsWith("Email hoặc") && <> <button type="button" onClick={() => setForgot(true)} className="ul-link font-semibold">Quên mật khẩu?</button></>}
            </Notice>
          )}

          {/* Khi gửi: aria-busy hiện vòng xoay, nút giữ nguyên bề rộng (DESIGN.md, mục Loading) */}
          <button className="btn btn-primary btn-lg w-full mt-1" disabled={busy} aria-busy={busy}>
            <span>{mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}</span><Icon name="right" size={18} />
          </button>
        </form>

        {google && (
          <>
            <div className="flex items-center gap-3 my-5 text-[13px] text-[var(--hc-muted)]">
              <span className="flex-1 h-px bg-[var(--hc-line)]" />hoặc<span className="flex-1 h-px bg-[var(--hc-line)]" />
            </div>
            <GoogleButton onClick={loginGoogle} disabled={busy} />
          </>
        )}

        <p className="text-center text-[14px] mt-6">
          {mode === "login" ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <button type="button" onClick={() => switchMode(mode === "login" ? "register" : "login")} className="ul-link font-semibold text-[var(--hc-primary)] py-2">
            {mode === "login" ? "Đăng ký ngay" : "Đăng nhập"}
          </button>
        </p>
      </div>
    </>
  );

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="wrap h-[72px] flex items-center justify-between shrink-0">
        <Link to="/" aria-label="Hảo Cake, về trang chủ"><Logo size="sm" /></Link>
        <Link to="/" className="btn btn-ghost group"><Icon name="left" size={18} className="transition-transform duration-500 group-hover:-translate-x-1" /><span className="hidden sm:inline">Về trang chủ</span><span className="sm:hidden">Trang chủ</span></Link>
      </header>

      <main className="flex-1 wrap max-w-[1320px] grid lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,500px)] gap-6 lg:gap-12 xl:gap-20 items-center pb-10 lg:py-8">
        <div className="hidden lg:block"><Showcase mode={mode} /></div>

        <div className="w-full max-w-[520px] mx-auto lg:mx-0 grid gap-4">
          <MiniHero mode={mode} />
          <section className="glass rounded-[28px] p-5 sm:p-8 xl:p-10" aria-labelledby="auth-title">{body}</section>
        </div>
      </main>

      <footer className="wrap py-5 text-[13px] text-[var(--hc-muted)] flex flex-wrap justify-between gap-2">
        <span>© 2026 Hảo Cake</span>
        <span>Cần hỗ trợ? Gọi <a href={"tel:" + SHOP.tel} className="ul-link font-semibold text-[var(--hc-ink)] tabular-nums">{SHOP.phone}</a></span>
      </footer>
    </div>
  );
}
