import React, { useState } from "react";
import { Icon, Logo } from "../shared/ui";
import { adminAuth } from "../shared/catalog";
import { Link } from "../router";

/* Đăng nhập quản trị: tài khoản tạo trong Supabase (Authentication → Users), có tên trong bảng admins */
export default function AdminLogin({ denied, email: signedEmail, onDone }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !pw) { setErr("Nhập email và mật khẩu"); return; }
    setBusy(true); setErr("");
    try { await adminAuth.signIn(email, pw); onDone(); }
    catch (e2) { setErr(e2.message); }
    setBusy(false);
  };

  return (
    <div className="min-h-[100dvh] grid place-items-center p-4 safe-t">
      <div className="w-full max-w-[420px]">
        <div className="flex justify-center"><Logo /></div>
        <section className="glass rounded-[28px] p-6 sm:p-8 mt-6" aria-labelledby="al-title">
          <div className="font-script text-[22px] text-[var(--hc-primary)] leading-none">Khu vực quản trị</div>
          <h1 id="al-title" className="text-[24px] font-bold text-[var(--hc-ink)] mt-2">Đăng nhập admin</h1>

          {denied ? (
            <div className="mt-5 grid gap-4">
              <div className="rounded-xl bg-[var(--hc-warning-bg)] text-[var(--hc-warning)] px-4 py-3 text-[14px] flex gap-2.5">
                <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
                <span>Tài khoản <b>{signedEmail}</b> chưa có quyền quản trị. Thêm tài khoản này vào bảng <code>admins</code> trong Supabase (xem README).</span>
              </div>
              <button className="btn btn-outline btn-lg w-full" onClick={() => adminAuth.signOut().then(onDone)}>Đăng nhập tài khoản khác</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4 mt-6">
              <div className="grid gap-1.5">
                <label htmlFor="al-email" className="text-[14px] font-medium text-[var(--hc-ink)]">Email</label>
                <input id="al-email" type="email" className="field h-12" value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} autoComplete="username" placeholder="admin@haocake.vn" />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="al-pw" className="text-[14px] font-medium text-[var(--hc-ink)]">Mật khẩu</label>
                <span className="relative block">
                  <input id="al-pw" type={show ? "text" : "password"} className="field h-12 pr-12" value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} autoComplete="current-password" />
                  <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-1 top-1 w-10 h-10 grid place-items-center rounded-lg text-[var(--hc-muted)] hover:text-[var(--hc-primary)] hover:bg-[var(--hc-primary-soft)] transition-colors" aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={show}>
                    <Icon name={show ? "eyeOff" : "eye"} size={19} />
                  </button>
                </span>
              </div>
              {err && <p role="alert" className="text-[13px] text-[var(--hc-danger)] auth-msg">{err}</p>}
              <button className="btn btn-primary btn-lg w-full mt-1" disabled={busy} aria-busy={busy}><span>Đăng nhập</span></button>
            </form>
          )}
        </section>
        <p className="text-center mt-5"><Link to="/" className="ul-link text-[14px] font-medium text-[var(--hc-ink)]">Về trang web</Link></p>
      </div>
    </div>
  );
}
