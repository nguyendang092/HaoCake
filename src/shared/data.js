// Dữ liệu giả cho bản mẫu. Ảnh: Unsplash.
const u = (id, w = 600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const IMG = {
  hero: u("1535141192574-5d4897c12636", 900),
  choco: u("1578985545062-69928b1d9587"),
  strawberry: u("1565958011703-44f9829ba187"),
  pink: u("1621303837174-89787a7d4729"),
  tiramisu: u("1571115177098-24ec42ed204d"),
  oreo: u("1557925923-cd4648e211a0"),
  ombre: u("1586985289688-ca3cf47d3e6e"),
  rainbow: u("1464349095431-e9a21285b5f3"),
  cupcake: u("1563729784474-d77dbb933a9e"),
  pannacotta: u("1488477181946-6428a0291777"),
  cheesecakeBlue: u("1567171466295-4afa63d45416"),
  cheesecakeSlice: u("1533134242443-d4fd215305ad"),
  cheesecakeJp: u("1524351199678-941a58a3df50"),
  mousseStraw: u("1611293388250-580b08c4a145"),
  mousseChoco: u("1602351447937-745cb720612f"),
  weddingTier: u("1535254973040-607b474cb50d"),
  weddingNaked: u("1519654793190-2e8a4806f1f2"),
  dripOreo: u("1616690710400-a16d146927c5"),
  dripGold: u("1627834377411-8da5f4f09de8"),
  spongeOrange: u("1488477304112-4944851de03d"),
  spongeBlue: u("1506459225024-1428097a7e18"),
  cupChoco: u("1550617931-e17a7b70dce2"),
  cupMint: u("1486427944299-d1955d23e34d"),
  cookies: u("1558961363-fa8fdf82db35"),
  macaron: u("1569864358642-9d1684040f43"),
  croissant: u("1555507036-ab1f4038808a"),
  bread: u("1509440159596-0249088772ff"),
  brownie: u("1606313564200-e75d5e30476c"),
  blackberry: u("1559620192-032c4bc4674e"),
};

// Thông tin tiệm (lấy từ site cũ)
export const SHOP = {
  phone: "0344 721 551",
  tel: "0344721551",
  address: "Ấp 6 Phước Bình, Long Thành, Đồng Nai",
  hours: "08:00 – 20:00, tất cả các ngày",
  mapQuery: "Phước Bình, Long Thành, Đồng Nai",
};

// group: "cake" = bánh kem nguyên ổ, "small" = bánh nhỏ & bánh ngọt
export const CATEGORIES = [
  { slug: "banh-kem", group: "cake", name: "Bánh kem sinh nhật", img: IMG.pink, desc: "Bánh kem trang trí cho tiệc sinh nhật, kỷ niệm" },
  { slug: "socola", group: "cake", name: "Bánh socola", img: IMG.choco, desc: "Socola Bỉ đậm vị, phủ ganache, brownie" },
  { slug: "trai-cay", group: "cake", name: "Bánh trái cây", img: IMG.strawberry, desc: "Dâu, việt quất, trái cây tươi theo mùa" },
  { slug: "mousse", group: "cake", name: "Bánh mousse", img: IMG.mousseStraw, desc: "Mousse mềm mịn, tan trong miệng, dùng lạnh" },
  { slug: "cheesecake", group: "cake", name: "Cheesecake", img: IMG.cheesecakeBlue, desc: "Cheesecake nướng kiểu New York và Nhật Bản" },
  { slug: "bong-lan", group: "cake", name: "Bánh bông lan", img: IMG.spongeOrange, desc: "Bông lan mềm xốp, kem tươi nhẹ, ít ngọt" },
  { slug: "tao-hinh", group: "cake", name: "Bánh vẽ & tạo hình", img: IMG.dripOreo, desc: "Bánh drip, vẽ tay, tạo hình theo chủ đề" },
  { slug: "banh-cuoi", group: "cake", name: "Bánh cưới", img: IMG.weddingTier, desc: "Bánh nhiều tầng cho tiệc cưới, đặt trước 3 ngày" },
  { slug: "tiramisu", group: "small", name: "Tiramisu & bánh lạnh", img: IMG.tiramisu, desc: "Tiramisu, panna cotta mát lạnh" },
  { slug: "cupcake", group: "small", name: "Cupcake", img: IMG.cupcake, desc: "Bánh nhỏ xinh, hộp 6 chiếc" },
  { slug: "cookies", group: "small", name: "Cookies & macaron", img: IMG.macaron, desc: "Hộp quà bánh quy, macaron Pháp" },
  { slug: "banh-mi", group: "small", name: "Bánh mì & croissant", img: IMG.croissant, desc: "Croissant bơ Pháp, bánh mì nướng mỗi sáng" },
];
export const CATEGORY_GROUPS = [
  ["cake", "Bánh kem"],
  ["small", "Bánh nhỏ & bánh ngọt"],
];

export const OCCASIONS = [
  { slug: "sinh-nhat", name: "Sinh nhật", title: "Bánh sinh nhật", icon: "gift" },
  { slug: "cuoi-hoi", name: "Cưới hỏi", title: "Bánh cho tiệc cưới hỏi", icon: "heart" },
  { slug: "ky-niem", name: "Kỷ niệm", title: "Bánh ngày kỷ niệm", icon: "calendar" },
  { slug: "valentine", name: "Valentine", title: "Bánh Valentine", icon: "heart" },
  { slug: "qua-tang", name: "Quà tặng", title: "Bánh làm quà tặng", icon: "gift" },
  { slug: "tiec-tra", name: "Tiệc trà", title: "Bánh cho tiệc trà", icon: "users" },
];

// Số lượt đánh giá dạng gọn: 1240 -> "1,2k"
export const fmtCount = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace(".", ",").replace(",0", "") + "k" : String(n));

// dist: tỉ lệ % đánh giá 5, 4, 3, 2, 1 sao
const RAW = [
  { id: 1, cat: "socola", occ: ["sinh-nhat","ky-niem"], name: "Bánh Socola Delight", price: 299000, old: 349000, rating: 4.9, count: 1240, dist: [88, 8, 2, 1, 1], img: IMG.choco, featured: true,
    desc: "Cốt bánh socola ẩm mềm, xen lớp kem tươi socola Bỉ 54%, phủ ganache chảy và kem bắt hoa." },
  { id: 2, cat: "trai-cay", occ: ["sinh-nhat","tiec-tra"], name: "Bánh Dâu Tươi", price: 279000, rating: 4.9, count: 980, dist: [86, 10, 3, 1, 0], img: IMG.strawberry, featured: true,
    desc: "Bông lan vani mềm xốp, kem tươi ít ngọt và dâu Đà Lạt tươi xếp từng lớp." },
  { id: 3, cat: "banh-kem", occ: ["sinh-nhat"], name: "Bánh Kem Hồng Ốc Quế Sinh Nhật Bé Gái", price: 349000, rating: 4.9, count: 720, dist: [85, 11, 3, 1, 0], img: IMG.pink, featured: true,
    desc: "Bánh kem hồng phủ sốt dâu chảy, cắm ốc quế và cốm màu. Có thể ghi tên bé lên bánh." },
  { id: 4, cat: "tiramisu", occ: ["tiec-tra","ky-niem"], name: "Bánh Tiramisu Ý", price: 289000, rating: 4.8, count: 660, dist: [80, 14, 4, 1, 1], img: IMG.tiramisu, featured: true,
    desc: "Mascarpone Ý, bánh sâm panh nhúng cà phê espresso, rắc bột cacao nguyên chất." },
  { id: 5, cat: "socola", occ: ["sinh-nhat"], name: "Bánh Oreo Kem Sữa", price: 259000, rating: 4.7, count: 415, dist: [76, 15, 6, 2, 1], img: IMG.oreo,
    desc: "Cốt socola đen, kem sữa béo trộn bánh Oreo nghiền, phủ Oreo nguyên chiếc." },
  { id: 6, cat: "socola", occ: ["sinh-nhat","ky-niem"], name: "Bánh Socola Ombre Ba Tầng Màu", price: 399000, rating: 4.8, count: 238, dist: [82, 12, 4, 1, 1], img: IMG.ombre,
    desc: "Kem bơ socola chuyển ba sắc độ từ đậm tới nhạt, bắt hoa hồng thủ công từng cánh." },
  { id: 7, cat: "banh-kem", occ: ["sinh-nhat"], name: "Bánh Cầu Vồng Rắc Cốm", price: 329000, rating: 4.6, count: 352, dist: [72, 18, 6, 3, 1], img: IMG.rainbow,
    desc: "Sáu lớp bông lan sáu màu, kem phô mai nhẹ, phủ cốm màu giòn rụm." },
  { id: 8, cat: "cupcake", occ: ["qua-tang","tiec-tra"], name: "Cupcake Dâu Kem Phô Mai (hộp 6)", price: 159000, rating: 4.7, count: 506, dist: [77, 15, 5, 2, 1], img: IMG.cupcake,
    desc: "Sáu chiếc cupcake vani, kem phô mai dâu, trang trí dâu tươi và sốt socola trắng." },
  { id: 9, cat: "tiramisu", occ: ["tiec-tra","valentine"], name: "Panna Cotta Dâu (hộp 4)", price: 119000, rating: 0, count: 0, dist: [0, 0, 0, 0, 0], img: IMG.pannacotta,
    desc: "Panna cotta sữa tươi mềm mịn, sốt dâu tươi. Bốn hũ thuỷ tinh, dùng lạnh." },
  { id: 10, cat: "trai-cay", occ: ["sinh-nhat","ky-niem"], name: "Bánh Kem Dâu Việt Quất Hai Tầng", price: 1290000, rating: 5.0, count: 64, dist: [95, 5, 0, 0, 0], img: IMG.hero,
    desc: "Bánh hai tầng cho tiệc 20–25 người, phủ dâu tây, mâm xôi và việt quất tươi. Đặt trước 2 ngày." },
  { id: 11, cat: "cheesecake", occ: ["ky-niem", "tiec-tra"], name: "Cheesecake Việt Quất New York", price: 269000, rating: 4.8, count: 318, dist: [81, 13, 4, 1, 1], img: IMG.cheesecakeBlue,
    desc: "Cheesecake nướng đặc, béo, đế bánh quy bơ giòn, phủ sốt việt quất nấu tay." },
  { id: 12, cat: "cheesecake", occ: ["tiec-tra"], name: "Cheesecake Nhật Bản", price: 229000, rating: 4.7, count: 204, dist: [76, 16, 5, 2, 1], img: IMG.cheesecakeJp,
    desc: "Cheesecake Nhật mềm như bông, rung rinh, vị phô mai nhẹ và ít ngọt." },
  { id: 13, cat: "mousse", occ: ["valentine", "ky-niem", "sinh-nhat"], name: "Bánh Mousse Dâu Tây", price: 319000, old: 359000, rating: 4.9, count: 287, dist: [87, 9, 3, 1, 0], img: IMG.mousseStraw,
    desc: "Mousse dâu tây mịn, lớp thạch dâu bóng, đế bông lan vani và dâu tươi cắt lát." },
  { id: 14, cat: "mousse", occ: ["sinh-nhat", "ky-niem"], name: "Bánh Mousse Socola Ba Lớp", price: 339000, rating: 4.8, count: 176, dist: [82, 12, 4, 1, 1], img: IMG.mousseChoco,
    desc: "Ba lớp mousse socola đen, sữa và trắng, phủ ganache bóng và ngọc trai đường." },
  { id: 15, cat: "banh-cuoi", occ: ["cuoi-hoi"], name: "Bánh Cưới Hoa Hồng Ba Tầng", price: 3500000, rating: 5.0, count: 42, dist: [96, 4, 0, 0, 0], img: IMG.weddingTier,
    desc: "Ba tầng phủ fondant trắng, hoa hồng đường nặn tay. Phục vụ 60–80 khách." },
  { id: 16, cat: "banh-cuoi", occ: ["cuoi-hoi", "ky-niem"], name: "Bánh Cưới Naked Cake Hoa Tươi", price: 2800000, rating: 4.9, count: 37, dist: [92, 8, 0, 0, 0], img: IMG.weddingNaked,
    desc: "Phong cách mộc, lộ cốt bánh, trang trí hoa tươi theo mùa. Phục vụ 40–50 khách." },
  { id: 17, cat: "tao-hinh", occ: ["sinh-nhat"], name: "Bánh Drip Oreo Hồng Cao Tầng", price: 459000, rating: 4.8, count: 129, dist: [83, 11, 4, 1, 1], img: IMG.dripOreo,
    desc: "Bánh cao 15cm, sốt socola trắng chảy, Oreo, kẹo và macaron trang trí." },
  { id: 18, cat: "tao-hinh", occ: ["sinh-nhat", "ky-niem"], name: "Bánh Drip Vàng Hoa Khô", price: 499000, rating: 4.7, count: 88, dist: [78, 15, 5, 1, 1], img: IMG.dripGold,
    desc: "Sốt caramel vàng chảy, hoa khô, macaron và chocolate tạo hình." },
  { id: 19, cat: "bong-lan", occ: ["tiec-tra", "sinh-nhat"], name: "Bánh Bông Lan Cam Kem Sữa", price: 199000, rating: 4.6, count: 263, dist: [71, 19, 7, 2, 1], img: IMG.spongeOrange,
    desc: "Bông lan cam thơm, kem sữa tươi, cam lát sên đường." },
  { id: 20, cat: "bong-lan", occ: ["tiec-tra"], name: "Bánh Bông Lan Kem Tươi Việt Quất", price: 249000, rating: 4.7, count: 191, dist: [77, 15, 5, 2, 1], img: IMG.spongeBlue,
    desc: "Bông lan vani, kem tươi đánh bông, việt quất tươi và lá vàng trang trí." },
  { id: 21, cat: "cupcake", occ: ["qua-tang", "sinh-nhat"], name: "Cupcake Socola (hộp 6)", price: 149000, rating: 4.7, count: 342, dist: [76, 16, 5, 2, 1], img: IMG.cupChoco,
    desc: "Sáu chiếc cupcake socola, kem bơ socola bắt hoa, hạt socola rắc mặt." },
  { id: 22, cat: "cupcake", occ: ["qua-tang", "tiec-tra"], name: "Cupcake Bạc Hà (hộp 6)", price: 149000, rating: 4.5, count: 97, dist: [68, 20, 8, 3, 1], img: IMG.cupMint,
    desc: "Cupcake vani, kem bơ bạc hà mát, màu xanh pastel." },
  { id: 23, cat: "cookies", occ: ["qua-tang", "tiec-tra"], name: "Cookies Socola Chip (hộp 12)", price: 99000, rating: 4.8, count: 612, dist: [82, 12, 4, 1, 1], img: IMG.cookies,
    desc: "Cookies bơ nướng giòn ngoài, mềm trong, nhiều socola chip." },
  { id: 24, cat: "cookies", occ: ["qua-tang", "valentine"], name: "Macaron Pháp Mix Vị (hộp 12)", price: 189000, rating: 4.7, count: 274, dist: [77, 15, 5, 2, 1], img: IMG.macaron,
    desc: "Mười hai chiếc macaron sáu vị: vani, dâu, chanh dây, matcha, socola, việt quất." },
  { id: 25, cat: "banh-mi", occ: ["tiec-tra"], name: "Croissant Bơ Pháp (hộp 4)", price: 89000, rating: 4.6, count: 158, dist: [72, 18, 7, 2, 1], img: IMG.croissant,
    desc: "Croissant cán 27 lớp bơ lạt Pháp, nướng mỗi sáng, giòn rụm." },
  { id: 26, cat: "banh-mi", occ: ["tiec-tra"], name: "Bánh Mì Nguyên Cám Hạt Óc Chó", price: 59000, rating: 4.4, count: 73, dist: [62, 23, 10, 3, 2], img: IMG.bread,
    desc: "Bột mì nguyên cám, men tự nhiên, óc chó rang. Hợp ăn sáng, ít đường." },
  { id: 27, cat: "socola", occ: ["qua-tang"], name: "Brownie Socola Hạnh Nhân", price: 129000, rating: 4.8, count: 233, dist: [83, 11, 4, 1, 1], img: IMG.brownie,
    desc: "Brownie socola đặc, ẩm, hạnh nhân rang. Hộp 9 miếng vuông." },
  { id: 28, cat: "trai-cay", occ: ["sinh-nhat", "ky-niem"], name: "Bánh Kem Mâm Xôi Đen", price: 359000, rating: 4.7, count: 112, dist: [78, 14, 5, 2, 1], img: IMG.blackberry,
    desc: "Bông lan vani, kem tươi, mâm xôi đen và hoa ăn được trang trí." },
];

export const PRODUCTS = RAW.map((p) => ({ ...p, reviews: fmtCount(p.count) }));
export const catOf = (slug) => CATEGORIES.find((c) => c.slug === slug);

// Ảnh của một bánh: dùng các ảnh đã tải lên; chỉ có một ảnh Unsplash thì cắt cận vài góc để có ảnh phụ
const zoom = (src, z, x, y) => `${src}&crop=focalpoint&fp-z=${z}&fp-x=${x}&fp-y=${y}`;
export function galleryOf(p) {
  if (p.images?.length > 1) return p.images;
  const main = p.images?.[0] || p.img;
  if (!main) return [""];
  if (main.includes("images.unsplash.com")) return [main, zoom(main, 1.7, 0.35, 0.4), zoom(main, 1.7, 0.65, 0.6), zoom(main, 2.2, 0.5, 0.3)];
  return [main];
}

// Đánh giá mẫu, chia cho từng bánh theo id
const REVIEW_POOL = [
  { name: "Nguyễn Thị Phương Thảo", rating: 5, text: "Bánh mềm, kem ít ngọt đúng như mô tả. Giao đúng giờ, shipper cầm bánh cẩn thận, hộp không móp chút nào. Cả nhà ai cũng khen, chắc chắn sẽ đặt lại cho sinh nhật mẹ tháng sau.", helpful: 24, photo: true },
  { name: "Trần Minh Khoa", rating: 5, text: "Đặt sinh nhật bạn gái, bánh đẹp y hình. Ghi chữ rất đẹp.", helpful: 12 },
  { name: "Lê Hoàng Yến", rating: 4, text: "Vị ngon, cốt bánh ẩm. Trừ một sao vì giao trễ khoảng 20 phút so với hẹn.", helpful: 8 },
  { name: "Phạm Quốc Bảo", rating: 5, text: "Lần thứ ba đặt ở Hảo Cake, chất lượng vẫn ổn định.", helpful: 5 },
  { name: "Võ Ngọc Anh", rating: 3, text: "Bánh ngon nhưng size 12cm hơi nhỏ so với mình nghĩ, nên chọn 16cm nếu 4 người trở lên.", helpful: 17 },
  { name: "Đặng Thu Hà", rating: 5, text: "Kem mịn, không bị ngấy. Bé nhà mình ăn hết hai miếng liền.", helpful: 3, photo: true },
  { name: "Bùi Thanh Tùng", rating: 2, text: "Bánh bị lệch kem một bên khi nhận, có lẽ do đường xa. Shop đã gọi lại xin lỗi và tặng voucher.", helpful: 9 },
  { name: "Hoàng Mai", rating: 5, text: "Ngon!", helpful: 0 },
];
const DATES = ["14/12/2026", "12/12/2026", "09/12/2026", "05/12/2026", "30/11/2026", "26/11/2026", "20/11/2026", "11/11/2026"];
const SIZES = ["12cm", "16cm", "20cm"];

export function reviewsFor(product) {
  if (!product.count) return [];
  const sized = CATEGORIES.find((c) => c.slug === product.cat)?.group === "cake" && product.cat !== "banh-cuoi";
  return REVIEW_POOL.map((r, i) => {
    const k = (i + product.id) % REVIEW_POOL.length;
    return { ...REVIEW_POOL[k], id: product.id * 100 + i, date: DATES[i], size: sized ? SIZES[(i + product.id) % 3] : null };
  });
}

export const CART = [
  { ...PRODUCTS[0], size: "12cm", qty: 1 },
  { ...PRODUCTS[1], size: "16cm", qty: 1 },
];
export const SUBTOTAL = 578000;
export const DISCOUNT = 30000;
export const TOTAL = 548000;

export const ORDERS = [
  { code: "#HC20261201", name: "Nguyễn Văn An", total: 548000, status: "processing", date: "15/12/2026" },
  { code: "#HC20261130", name: "Trần Thị Bích", total: 279000, status: "delivered", date: "14/12/2026" },
  { code: "#HC20261129", name: "Lê Văn Cường", total: 349000, status: "delivered", date: "14/12/2026" },
  { code: "#HC20261128", name: "Nguyễn Thị Phương Thảo", total: 1284000, status: "shipping", date: "13/12/2026" },
  { code: "#HC20261127", name: "Phạm Minh Đức", total: 0, status: "cancelled", date: "13/12/2026" },
];

// Doanh thu theo tháng, đơn vị triệu đồng
export const REVENUE = [
  { m: "T7", v: 62 }, { m: "T8", v: 78 }, { m: "T9", v: 71 },
  { m: "T10", v: 96 }, { m: "T11", v: 108 }, { m: "T12", v: 124.8 },
];

export const CATEGORY_SHARE = [
  { name: "Bánh kem", pct: 45, color: "#155bc4" },
  { name: "Socola", pct: 35, color: "#7fb0f5" },
  { name: "Tiramisu", pct: 20, color: "#f5b544" },
];
