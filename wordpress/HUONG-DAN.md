# Đưa trang chủ mới lên wwpath.vn (WordPress)

Trang chủ mới được đóng gói thành plugin **WWP – Trang chủ mới**. Plugin thêm một mẫu trang (page template) cho trang chủ, và có công tắc để dùng **header + footer mới cho toàn site**. Không sửa Astra Child; mặc định công tắc đang tắt nên các trang khác chưa bị ảnh hưởng.

## 0. Tạo file plugin

```
python wordpress/build.py
```

→ ra file `dist/wwp-home.zip`. Mỗi lần sửa `index.html`, CSS, JS hoặc ảnh, chạy lại lệnh này rồi upload bản mới.

## 1. Sao lưu

cPanel → Backup (hoặc plugin backup đang dùng): sao lưu **database + wp-content** trước khi làm.

## 2. Cài plugin

Cách A – wp-admin: **Plugins → Add New → Upload Plugin** → chọn `wwp-home.zip` → Install → **Activate**.

Cách B – cPanel: File Manager → `public_html/wp-content/plugins/` → Upload `wwp-home.zip` → Extract (ra thư mục `wwp-home`) → vào wp-admin bật plugin.

> Cập nhật bản mới: xoá thư mục `wp-content/plugins/wwp-home` cũ rồi giải nén bản mới (cài đặt đã lưu vẫn giữ nguyên).

## 3. Tạo form Contact Form 7

1. **Contact → Add New**, đặt tên "Đặt lịch tư vấn riêng".
2. Tab **Form**: xoá hết nội dung mặc định, dán toàn bộ nội dung file `wordpress/cf7-form.txt`.
3. Tab **Mail**: làm theo `wordpress/cf7-mail.txt` (nhập email nhận lead).
4. Save → copy **ID** trong shortcode, ví dụ `[contact-form-7 id="1a2b3c4" …]` → `1a2b3c4`.

## 4. Cài đặt plugin

**Settings → WWP Trang chủ**:

- Chọn chuyên mục cho 4 tab WWP Insights (đã chọn sẵn mặc định, đổi tuỳ ý):

  | Tab | Mặc định |
  |---|---|
  | Phân tích thị trường | Dự án tại Mỹ |
  | Chính sách & Visa Bulletin | Lịch Visa Hàng Tháng |
  | Góc nhìn chuyên gia | Định cư Mỹ |
  | Cẩm nang định cư – đầu tư | Hậu Định Cư Mỹ |

- Dán ID form CF7 ở bước 3 → **Lưu cài đặt**.

## Cập nhật Sự kiện & Hội thảo

**Settings → WWP Trang chủ → Sự kiện & Hội thảo**:

- **Sự kiện sắp diễn ra**: mỗi dòng 1 sự kiện theo mẫu
  `Ngày | Tên sự kiện | Địa điểm | Giờ | Link đăng ký`
  ví dụ `20/12/2026 | Hội thảo: Đầu tư EB-5 năm 2027 | TP. Hồ Chí Minh | 09:00 | https://wwpath.vn/event-hoi-thao/`.
  Link để trống → nút "Đăng ký" kéo xuống form tư vấn. Sự kiện qua ngày tự ẩn, tự sắp theo ngày gần nhất.
- **Sự kiện đã tổ chức**: tự lấy 3 bài mới nhất của chuyên mục đã chọn (mặc định "Event - Hội thảo"). Đăng bài sự kiện kèm ảnh đại diện vào chuyên mục là trang chủ tự cập nhật.

Lưu xong nhớ **LiteSpeed Cache → Purge All**.

## 5. Xem thử trước (chưa ảnh hưởng trang chủ thật)

1. **Pages → Add New**, tiêu đề "Trang chủ mới" (không cần nhập nội dung).
2. Khung bên phải → **Template: Trang chủ WWP mới** → Publish.
   - Nếu trang đang mở bằng Elementor: bấm "Back to WordPress Editor" trước, hoặc vào Quick Edit ở danh sách Pages để chọn Template.
3. Mở link trang vừa tạo để xem và gửi thử form.

## 6. Đặt làm trang chủ

**Settings → Reading → Your homepage displays: A static page → Homepage: "Trang chủ mới"** → Save.

Sau đó **LiteSpeed Cache → Purge All**.

Muốn quay lại trang chủ cũ: đổi Homepage về trang cũ ở bước 6 là xong.

## 7. Bật header + footer mới cho toàn site

Khi trang chủ mới đã ổn: **Settings → WWP Trang chủ → Header + footer mới → chọn "Toàn site"** → Lưu → **LiteSpeed Cache → Purge All**.

- Mọi trang (bài viết, chuyên mục, trang chương trình, trang Elementor…) đổi sang header + footer mới; **nội dung từng trang giữ nguyên**.
- Plugin thay header/footer của Astra (Astra Header/Footer Builder) bằng header/footer mới; CSS của header mới chỉ tác động bên trong header/footer nên không làm lệch nội dung trang.
- Menu mới đã gồm đủ các mục của menu cũ: các nước châu Âu (Síp, Hy Lạp, Thổ Nhĩ Kỳ, Malta, Bồ Đào Nha), Grenada, Dự án châu Âu & Grenada (trong menu **Hệ sinh thái**), Check tỷ lệ đậu visa, Tin định cư châu Âu (WWP Insights), Ưu đãi (Sự kiện), Tuyển dụng (Về Worldwide Path) – và có ở footer.
- Menu được viết sẵn trong plugin (không sửa ở Appearance → Menus). Muốn thêm/bớt mục: sửa `index.html` → chạy lại `python wordpress/build.py` → upload bản mới.
- Nút "lên đầu trang" của Astra tự ẩn (đã có nút riêng); nút gọi/Zalo của header mới tự ẩn vì site đã có thanh liên hệ nổi.
- Muốn quay lại header/footer cũ: chọn lại **"Chỉ trang chủ mới"** → Lưu → Purge All.

Kiểm tra sau khi bật: 1 bài viết, 1 trang chuyên mục, 1 trang chương trình (vd. EB-5), 1 trang Elementor, cả trên điện thoại (menu ☰).

## 8. Trang Giới thiệu mới (/ve-worldwide-path)

1. Cài bản plugin mới (1.3.0 trở lên) như bước 2.
2. **Pages → Giới thiệu → Quick Edit (Sửa nhanh)** → ô **Template** chọn **Giới thiệu WWP** → **Update**.
   Đường dẫn `/ve-worldwide-path/`, tiêu đề và mô tả SEO của Rank Math giữ nguyên; nội dung Elementor cũ vẫn còn trong trang (không hiển thị) nên muốn quay lại chỉ cần đổi Template về như cũ.
3. Tạo 2 trang câu chuyện nhà sáng lập: **Pages → Add New**
   - Tiêu đề `Jaclyn Do`, slug `jaclyn-do`, **không chọn Parent** (để trống), Template **Câu chuyện Jaclyn Do** → Publish.
   - Tiêu đề `Sean Truong`, slug `sean-truong`, không chọn Parent, Template **Câu chuyện Sean Truong** → Publish.
   Đường dẫn sẽ là `/jaclyn-do/` và `/sean-truong/` (nút "Đọc câu chuyện" trên trang Giới thiệu đã trỏ sẵn về đây). Nội dung trang để trống, không cần Elementor.
4. **LiteSpeed Cache → Purge All**.

Trang dùng chung header, footer, form đặt lịch (Contact Form 7) và CSS/JS với trang chủ mới.

**Sửa nội dung:** sửa `pages/gioi-thieu.html`, `pages/jaclyn-do.html`, `pages/sean-truong.html` (chỉ phần nội dung, không có header/footer) → chạy `python wordpress/build.py` → upload plugin mới.
File `gioi-thieu.html` ở thư mục gốc là bản xem thử được tạo tự động, đừng sửa tay.
**Thêm trang mới cùng kiểu:** tạo `pages/<ten>.html`, thêm một dòng vào `wwp_home_templates()` trong `wwp-home.php`, chạy build.

## Ghi chú

- Rank Math: vào trang "Trang chủ mới" → Rank Math → nhập SEO title / description. Nên giữ nguyên title cũ đang lên top:
  `Worldwide Path - Công Ty Tư Vấn Đầu Tư Định Cư Mỹ, Châu Âu, Visa Du Học`.
- H1 của trang: "Worldwide Path – Tư vấn đầu tư định cư Mỹ, châu Âu, visa và thành lập doanh nghiệp tại Mỹ. Tầm nhìn của bạn, chuyên môn của chúng tôi" (phần đầu chỉ dành cho Google, không hiện trên giao diện).
- Link trong header/footer đã trỏ về trang thật của wwpath.vn (trang chương trình, dịch vụ, chuyên mục); các mục chưa có trang riêng trỏ về đúng phần trên trang chủ (`/#lien-he`, `/#tam-nhin`…). Ô "Mới nhất" trong menu WWP Insights tự lấy bài mới nhất của chuyên mục tab "Chính sách & Visa Bulletin".
- WWP Insights tự cập nhật khi đăng bài mới vào các chuyên mục đã chọn; ảnh lấy từ **Featured image** của bài.
- Tab "Video & Podcast" là nội dung cố định (link YouTube, TikTok, Facebook).
- Nếu sau khi bật LiteSpeed "CSS/JS Combine" mà giao diện lệch, thêm `wwp-home` vào danh sách loại trừ của LiteSpeed (Page Optimization → Tuning) – áp dụng cho cả `header.css` / `header.js` của header toàn site.

## 9. Trang Định cư Mỹ (/dinh-cu-my/)

1. Cài plugin bản 1.4.0 trở lên.
2. Pages → Add New: tiêu đề `Định cư Mỹ`, slug `dinh-cu-my`, Template **Định cư Mỹ (6 chương trình)** → Publish. Nội dung để trống, không cần Elementor.
3. LiteSpeed Cache → Purge All.

Menu "Hệ sinh thái → Định cư Mỹ", thẻ "Định cư Mỹ" ở trang chủ và chân trang đã trỏ sẵn về `/dinh-cu-my/`. Mỗi chương trình có nút "Xem chi tiết" dẫn về trang chương trình cũ (không thay đổi).
Sửa nội dung: `pages/dinh-cu-my.html`.
