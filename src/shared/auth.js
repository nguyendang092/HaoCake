// Kiểm tra form đăng nhập / đăng ký, dùng chung cho web và app.
// Chỉ kiểm phía giao diện; gọi máy chủ nằm ở account.js.

const PHONE = /^0\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const digits = (s) => s.replace(/[\s.]/g, "");

export const validEmail = (v) => EMAIL.test(v.trim());

export function validateLogin({ id, password }) {
  const e = {};
  const v = id.trim();
  if (!v) e.id = "Nhập email bạn đã dùng khi đăng ký";
  else if (!EMAIL.test(v)) e.id = PHONE.test(digits(v)) ? "Đăng nhập bằng email nhé, số điện thoại chỉ dùng để tiệm gọi xác nhận đơn" : "Email chưa đúng dạng ten@email.com";
  if (!password) e.password = "Nhập mật khẩu";
  else if (password.length < 6) e.password = "Mật khẩu có ít nhất 6 ký tự";
  return e;
}

export function validateRegister({ name, phone, email, password, agree }) {
  const e = {};
  if (name.trim().length < 2) e.name = "Nhập họ và tên để tiệm gọi xác nhận đơn";
  if (!PHONE.test(digits(phone))) e.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
  if (!email.trim()) e.email = "Nhập email để đăng nhập và lấy lại mật khẩu";
  else if (!EMAIL.test(email.trim())) e.email = "Email chưa đúng dạng ten@email.com";
  if (password.length < 8) e.password = "Mật khẩu cần ít nhất 8 ký tự";
  if (!agree) e.agree = "Bạn cần đồng ý điều khoản để tạo tài khoản";
  return e;
}

// Độ mạnh mật khẩu: 0–4, kèm chữ để không chỉ dựa vào màu
export function strength(pw) {
  if (!pw) return { score: 0, label: "", tone: "" };
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/\d/.test(pw) && /[a-zA-Z]/.test(pw)) s++;
  if (/[A-Z]/.test(pw) && /[^a-zA-Z0-9]/.test(pw)) s++;
  s = Math.max(1, s);
  const map = {
    1: ["Yếu", "danger"],
    2: ["Tạm được", "warning"],
    3: ["Mạnh", "success"],
    4: ["Rất mạnh", "success"],
  };
  return { score: s, label: map[s][0], tone: map[s][1] };
}
