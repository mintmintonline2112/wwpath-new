# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Worldwide Path
**Generated:** 2026-12-08 13:44:32
**Category:** Luxury/Premium Brand

---

## Global Rules

### Color Palette

| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary | `#432F14` | `--color-primary` |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Secondary | `#5E4520` | `--color-secondary` |
| Accent/CTA | `#FFCE53` | `--color-accent` |
| Background | `#FAFAF7` | `--color-background` |
| Foreground | `#111111` | `--color-foreground` |
| Muted | `#F6F6F6` | `--color-muted` |
| Border | `#EAEAEA` | `--color-border` |
| Destructive | `#DC2626` | `--color-destructive` |
| Ring | `#FFCE53` | `--color-ring` |

**Color Notes:** Theo bộ màu hiện tại của wwpath.vn: nâu thương hiệu `#432F14` (header, nền tối), vàng `#FFCE53` (nút CTA, điểm nhấn – chữ trên nút luôn màu nâu), kem `#FAFAF7`/`#FAF8F3` (nền). Chữ vàng trên nền sáng dùng `#8A6614` để đạt AA. Nâu tối `#2E200C` cho topbar/footer.

### Typography

- **Heading Font:** Roboto 700/900 (font của wwpath.vn)
- **Body Font:** Roboto 300/400/500
- **Mood:** financial, trustworthy, professional, corporate, banking, serious
- **Google Fonts:** [Roboto](https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,400&display=swap)

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,400&display=swap');
```

### Quy tắc xuống hàng (bắt buộc)

Mục tiêu: chữ chạy kín dòng, đọc liền mạch; không có dòng cụt ngủn, không có một chữ đứng trơ trọi ở dòng cuối.

1. **Đoạn văn, mô tả, nội dung thẻ, danh sách:** xuống hàng bình thường (`text-wrap: wrap`) để chữ lấp đầy dòng. **Không dùng `balance` hay `pretty` cho đoạn canh trái**: cả hai đều kéo chữ xuống sớm, làm dòng trên bị hụt và khối chữ trông bó hẹp.
2. **Dính chữ cuối:** `main.js` (hàm `glueTail`) tự nối 2 chữ cuối của mỗi đoạn bằng khoảng trắng không ngắt, nên dòng cuối luôn có vài chữ. Không tự thêm `&nbsp;` tay trong HTML.
3. **Tiêu đề (h1–h4) và đoạn canh giữa (từ tablet trở lên; trên điện thoại đoạn canh giữa cũng xuống hàng bình thường)** (mô tả dưới tiêu đề canh giữa, ghi chú cuối section, trích dẫn lớn): `text-wrap: balance` để các dòng dài gần bằng nhau. Đoạn canh trái tuyệt đối không dùng `balance`.
4. **Độ dài dòng:** đoạn mô tả dưới tiêu đề và lead rộng tối thiểu ~60 ký tự (khoảng 600–680px trên desktop), nội dung dài 65–80 ký tự. Không ép `max-width` hẹp (dưới 520px) cho đoạn văn nhiều chữ.
5. **Cụm từ không được tách:** tên riêng, số + đơn vị, cụm cố định (Worldwide Path, EB-5, 800.000 USD, I-526E…) bọc `<span class="nowrap">` khi bị tách ra hai dòng.
6. **Không dùng `<br>` trong đoạn văn** để ngắt dòng thủ công (sẽ thành dòng cụt ở màn hình khác). `<br>` chỉ dùng cho tiêu đề 2 vế có chủ đích (VD: "Quy trình 5 bước / chặt chẽ và minh bạch").
7. **Nhãn ngắn (tag, nút, chip):** nếu vừa một dòng thì giữ một dòng; thẻ quá hẹp thì đổi bố cục (danh sách, xếp dọc) chứ không để chữ trong chip bị gãy làm đôi.
8. **Kiểm tra trước khi giao:** xem ở 1440, 1024, 390px; dòng cuối của đoạn văn không được ngắn hơn ~1/4 chiều rộng khối, khối chữ nhiều dòng không được chiếm dưới ~60% chiều rộng khung chứa.
9. **Không tách từ ghép tiếng Việt:** tiếng Việt cách nhau theo âm tiết nên trình duyệt có thể ngắt giữa từ ("hệ sinh / thái", "ban / lãnh đạo"). `glueWords()` trong main.js nối các từ ghép trong từ điển `VI_WORDS` bằng khoảng trắng không ngắt (NBSP). Khi viết nội dung mới có cụm từ quan trọng, thêm cụm đó vào `VI_WORDS`.
10. **Mô tả căn giữa 2 dòng:** người viết tự đặt `<br class="br-lg">` tại ranh giới cụm ý (sau dấu phẩy, sau cụm danh từ trọn vẹn), ví dụ "…như một hệ sinh thái<br class="br-lg"> tư vấn di trú…". `.br-lg` tự ẩn ở ≤680px, khi đó chữ xuống hàng bình thường.

### Spacing Variables

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle lift |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.1)` | Cards, buttons |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` | Modals, dropdowns |
| `--shadow-xl` | `0 20px 25px rgba(0,0,0,0.15)` | Hero images, featured cards |

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: #FFCE53;
  color: #432F14; /* chữ nâu trên nền vàng – không dùng chữ trắng */
  padding: 12px 26px;
  border-radius: 4px;
  font-weight: 700;
  transition: all 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #432F14;
  border: 2px solid #432F14;
  padding: 12px 24px;
  border-radius: 4px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: #FAFAF9;
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 200ms ease;
  cursor: pointer;
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: #432F14;
  outline: none;
  box-shadow: 0 0 0 3px #432F1420;
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Editorial Premium – nâu/vàng theo wwpath.vn, ảnh thật của dự án & sự kiện

**Keywords:** Flowing glass, morphing, smooth transitions, fluid effects, translucent, animated blur, iridescent, chromatic aberration

**Best For:** Premium SaaS, high-end e-commerce, creative platforms, branding experiences, luxury portfolios

**Key Effects:** Morphing elements (SVG/CSS), fluid animations (400-600ms curves), dynamic blur (backdrop-filter), color transitions

### Page Pattern

**Pattern Name:** Storytelling + Feature-Rich

- **CTA Placement:** Above fold
- **Section Order:** Hero > Features > CTA

---

## Anti-Patterns (Do NOT Use)

- ❌ Cheap visuals
- ❌ Fast animations

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile
