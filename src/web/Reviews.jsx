import React, { useMemo, useState } from "react";
import { Icon, Stars, Img } from "../shared/ui";
import { reviewsFor } from "../shared/data";

const initials = (name) => name.split(" ").slice(-2).map((w) => w[0]).join("").toUpperCase();
const AVATAR_BG = ["#dbeafe", "#fce7f3", "#dcfce7", "#fef3c7", "#ede9fe"];

function Summary({ p, onWrite }) {
  return (
    <div className="tile rounded-2xl p-5 grid sm:grid-cols-[auto_1fr] gap-6 items-center">
      <div className="text-center sm:pr-6 sm:border-r border-[var(--hc-line)]">
        <div className="text-[44px] font-bold text-[var(--hc-ink)] leading-none tabular-nums">{p.rating.toFixed(1).replace(".", ",")}</div>
        <div className="mt-2"><Stars value={p.rating} size={18} /></div>
        <div className="text-[13px] mt-1.5">{p.count.toLocaleString("vi-VN")} đánh giá</div>
      </div>
      <div className="grid gap-1.5">
        {p.dist.map((pct, i) => (
          <div key={i} className="flex items-center gap-3 text-[13px]">
            <span className="w-10 shrink-0 tabular-nums text-[var(--hc-ink)] font-medium">{5 - i} sao</span>
            <span className="flex-1 h-2 rounded-full bg-[var(--hc-primary-soft)] overflow-hidden">
              <span className="block h-full rounded-full bg-[var(--hc-star)]" style={{ width: pct + "%" }} />
            </span>
            <span className="w-9 shrink-0 text-right tabular-nums">{pct}%</span>
          </div>
        ))}
        <button onClick={onWrite} className="btn btn-outline btn-sm justify-self-start mt-2"><Icon name="plus" size={15} />Viết đánh giá</button>
      </div>
    </div>
  );
}

function WriteForm({ onCancel, onSubmit }) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  return (
    <form
      className="tile rounded-2xl p-5 mt-4 grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) onSubmit({ rating, text: text.trim(), name: name.trim() || "Khách hàng" });
      }}
    >
      <div>
        <div className="text-[14px] font-semibold text-[var(--hc-ink)] mb-1.5">Bạn chấm bánh này mấy sao?</div>
        <div className="flex gap-1" role="radiogroup" aria-label="Số sao">
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={i + " sao"} onClick={() => setRating(i)} className="w-10 h-10 grid place-items-center rounded-lg hover:bg-[var(--hc-primary-soft)]">
              <svg width="26" height="26" viewBox="0 0 24 24" fill={i <= rating ? "var(--hc-star)" : "#d6e4fa"} aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg>
            </button>
          ))}
        </div>
      </div>
      <label className="grid gap-1.5">
        <span className="text-[14px] font-semibold text-[var(--hc-ink)]">Tên hiển thị</span>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Nguyễn Văn An" />
      </label>
      <label className="grid gap-1.5">
        <span className="text-[14px] font-semibold text-[var(--hc-ink)]">Cảm nhận của bạn</span>
        <textarea className="field h-28 py-3 resize-none" value={text} onChange={(e) => setText(e.target.value)} placeholder="Bánh có ngon không, giao hàng thế nào…" required />
      </label>
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Huỷ</button>
        <button className="btn btn-primary" disabled={!text.trim()}>Gửi đánh giá</button>
      </div>
    </form>
  );
}

function ReviewItem({ r, i, photo }) {
  const [liked, setLiked] = useState(false);
  return (
    <li className="py-5 border-b border-[var(--hc-line)] last:border-0 flex gap-3">
      <span className="w-10 h-10 shrink-0 rounded-full grid place-items-center text-[13px] font-bold text-[var(--hc-ink)]" style={{ background: AVATAR_BG[i % AVATAR_BG.length] }}>{initials(r.name)}</span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span className="text-[14px] font-semibold text-[var(--hc-ink)]">{r.name}</span>
          <span className="text-[12px] text-[var(--hc-muted)] tabular-nums">{r.date}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
          <Stars value={r.rating} size={14} />
          {r.size && <span className="text-[12px] text-[var(--hc-muted)]">Kích thước {r.size}</span>}
          {r.verified !== false && <span className="badge bg-[var(--hc-success-bg)] text-[var(--hc-success)] h-5 text-[11px]"><Icon name="check" size={12} strokeWidth={2.5} />&nbsp;Đã mua hàng</span>}
        </div>
        <p className="text-[14px] mt-2 leading-relaxed">{r.text}</p>
        {r.photo && <Img src={photo} alt={"Ảnh " + r.name + " chụp"} className="mt-3 w-20 h-20 rounded-xl" />}
        <button
          onClick={() => setLiked((v) => !v)}
          aria-pressed={liked}
          className={"mt-3 h-8 px-2.5 -ml-2.5 rounded-lg inline-flex items-center gap-1.5 text-[13px] " + (liked ? "text-[var(--hc-primary)] font-semibold" : "text-[var(--hc-muted)] hover:bg-[var(--hc-primary-soft)]")}
        >
          <Icon name="heart" size={15} /> Hữu ích{r.helpful + (liked ? 1 : 0) > 0 && " (" + (r.helpful + (liked ? 1 : 0)) + ")"}
        </button>
      </div>
    </li>
  );
}

export default function Reviews({ p }) {
  const [mine, setMine] = useState([]);
  const [writing, setWriting] = useState(false);
  const [filter, setFilter] = useState(0); // 0 = tất cả
  const all = useMemo(() => [...mine, ...reviewsFor(p)], [mine, p]);
  const shown = filter ? all.filter((r) => r.rating === filter) : all;
  const [limit, setLimit] = useState(5);

  const submit = (r) => {
    setMine((m) => [{ ...r, id: Date.now(), date: "Vừa xong", size: null, helpful: 0, verified: false }, ...m]);
    setWriting(false);
    setFilter(0);
  };

  return (
    <section id="danh-gia" className="glass rounded-3xl p-4 sm:p-6 mt-6 scroll-mt-24">
      <h2 className="text-[20px] font-bold text-[var(--hc-ink)] mb-4">Đánh giá từ khách hàng</h2>

      {p.count === 0 && mine.length === 0 ? (
        <div className="tile rounded-2xl py-10 px-6 text-center">
          <div className="text-[16px] font-semibold text-[var(--hc-ink)]">Chưa có đánh giá nào</div>
          <p className="text-[14px] mt-1">Bạn đã thử bánh này? Hãy là người đầu tiên chia sẻ cảm nhận.</p>
          {!writing && <button onClick={() => setWriting(true)} className="btn btn-primary mt-4">Viết đánh giá</button>}
        </div>
      ) : (
        <Summary p={p} onWrite={() => setWriting(true)} />
      )}

      {writing && <WriteForm onCancel={() => setWriting(false)} onSubmit={submit} />}

      {all.length > 0 && (
        <>
          <div className="flex gap-2 overflow-x-auto no-scrollbar mt-5 [mask-image:linear-gradient(to_right,black_85%,transparent)] sm:[mask-image:none]" role="group" aria-label="Lọc theo số sao">
            {[0, 5, 4, 3, 2, 1].map((s) => {
              const n = s ? all.filter((r) => r.rating === s).length : all.length;
              return (
                <button key={s} onClick={() => { setFilter(s); setLimit(5); }} aria-pressed={filter === s} className={"chip h-9 " + (filter === s ? "chip-on" : "")}>
                  {s ? s + " sao" : "Tất cả"} <span className="ml-1 tabular-nums">{n}</span>
                </button>
              );
            })}
          </div>

          {shown.length === 0 ? (
            <p className="text-[14px] py-8 text-center">Chưa có đánh giá {filter} sao.</p>
          ) : (
            <ul className="mt-1">
              {shown.slice(0, limit).map((r, i) => <ReviewItem key={r.id} r={r} i={i} photo={p.img} />)}
            </ul>
          )}
          {shown.length > limit && (
            <button onClick={() => setLimit((l) => l + 5)} className="btn btn-soft w-full mt-2">Xem thêm đánh giá</button>
          )}
        </>
      )}
    </section>
  );
}
