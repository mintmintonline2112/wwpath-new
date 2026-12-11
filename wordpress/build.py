"""
Đóng gói trang chủ (index.html + assets/) và các trang con (pages/*.html) thành plugin WordPress "wwp-home".

Trang con (vd. pages/gioi-thieu.html) chỉ chứa phần nội dung giữa header và footer;
script ghép với <head>, header, footer của index.html để tạo:
  - gioi-thieu.html ở thư mục gốc (xem thử trên máy, đừng sửa tay)
  - templates/gioi-thieu.php trong plugin (dùng chung parts/header.php, parts/footer.php)

Chạy:  python wordpress/build.py
Kết quả: dist/wwp-home/ và dist/wwp-home.zip (upload qua Plugins → Add New → Upload Plugin,
hoặc giải nén vào wp-content/plugins/ bằng cPanel).

Mỗi lần sửa index.html / CSS / JS / ảnh, chạy lại script này rồi upload bản mới.
"""
import re
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_PLUGIN = ROOT / "wordpress" / "plugin"
DIST = ROOT / "dist"
OUT = DIST / "wwp-home"
ASSET_PHP = "<?php echo esc_url( WWP_HOME_URL ); ?>assets/"


def fail(msg):
    sys.exit(f"[build] LỖI: {msg}")


def replace_once(text, pattern, repl, label, flags=re.S):
    new, n = re.subn(pattern, repl, text, count=1, flags=flags)
    if n != 1:
        fail(f"không tìm thấy đoạn '{label}' trong index.html")
    return new


def build_template(html, is_home=True):
    # 1. <head>: để WordPress (Rank Math, LiteSpeed, analytics…) tự in thẻ qua wp_head()
    html = replace_once(
        html, r"\A.*?<body>\n",
        "<?php defined( 'ABSPATH' ) || exit; ?>\n"
        "<!DOCTYPE html>\n"
        "<html <?php language_attributes(); ?> class=\"no-js\">\n"
        "<head>\n"
        "  <meta charset=\"<?php bloginfo( 'charset' ); ?>\" />\n"
        "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n"
        "  <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n"
        "  <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n"
        "  <?php wp_head(); ?>\n"
        "</head>\n"
        "<body <?php body_class( 'wwp-home' ); ?>>\n"
        "<?php wp_body_open(); ?>\n",
        "head",
    )

    # 2. WWP Insights → bài viết động từ WordPress (chỉ trang chủ)
    if is_home:
        html = replace_once(
            html, r"    <!-- ============ HERO: WWP INSIGHTS.*?\n    </section>\n",
            "<?php include __DIR__ . '/parts/insights.php'; ?>\n",
            "WWP Insights",
        )

    # 3. Form đặt lịch → Contact Form 7
    if 'id="bookingForm"' in html:
        html = replace_once(
            html, r'<form class="form reveal" id="bookingForm".*?</form>',
            '<div class="form reveal" id="bookingForm-wrap">\n'
            '          <h3 class="form__title">Đặt lịch tư vấn riêng</h3>\n'
            '          <?php echo wwp_home_form(); // phpcs:ignore ?>\n'
            '          <p class="form__legal">Khi gửi thông tin, bạn đồng ý với '
            '<a href="<?php echo esc_url( home_url( \'/chinh-sach-quyen-rieng-tu/\' ) ); ?>">Chính sách quyền riêng tư</a> của Worldwide Path.</p>\n'
            '        </div>',
            "form",
        )

    # 3b. Sự kiện & Hội thảo → sắp diễn ra (Settings) + đã tổ chức (bài trong chuyên mục)
    if is_home:
        html = replace_once(
            html, r'    <section class="section" id="su-kien">.*?\n    </section>\n',
            "<?php include __DIR__ . '/parts/events.php'; ?>\n",
            "Sự kiện",
        )

    # 4. Script: plugin tự nạp main.js; thêm wp_footer()
    html = replace_once(html, r'\s*<script src="assets/js/main\.js" defer></script>', "", "script main.js")
    html = replace_once(html, r"</body>", "<?php wp_footer(); ?>\n</body>", "</body>")

    # 4b. Ô "Mới nhất" trong mega menu Insights → bài mới nhất của tab Chính sách & Visa Bulletin
    html = replace_once(
        html, r'<a href="https://wwpath\.vn/[^"]*" class="mega-feature".*?</a>',
        "<?php wwp_home_mega_feature(); ?>", "mega-feature",
    )

    # 4c. Header + footer dùng được trên mọi trang: link "#muc" → "trang-chu/#muc"
    def absolutize_anchors(block):
        return re.sub(
            r'href="#(?!i-|main")([a-z0-9-]+)"',
            lambda m: f"href=\"<?php echo esc_url( home_url( '/#{m.group(1)}' ) ); ?>\"",
            block.group(0),
        )
    html = replace_once(html, r'<header class="header".*?</header>', absolutize_anchors, "header")
    html = replace_once(html, r'<footer class="footer">.*?</footer>', absolutize_anchors, "footer")

    # 4d. Link nội bộ wwpath.vn → home_url() (chạy đúng cả trên bản staging)
    html = re.sub(
        r'href="https://wwpath\.vn(/[^"]*)"',
        lambda m: f"href=\"<?php echo esc_url( home_url( '{m.group(1)}' ) ); ?>\"",
        html,
    )

    # 5. Đường dẫn ảnh / file → thư mục assets của plugin
    html = html.replace('"assets/', '"' + ASSET_PHP).replace("'assets/", "'" + ASSET_PHP)

    # 6. Logo về trang chủ
    html = html.replace('<a href="#" class="logo"', '<a href="<?php echo esc_url( home_url( \'/\' ) ); ?>" class="logo"')

    if "assets/js" in html.replace(ASSET_PHP, ""):
        fail("còn đường dẫn assets chưa đổi")

    # 7. Tách header + footer thành parts/header.php, parts/footer.php để dùng chung toàn site
    m = re.search(r'  <!-- SVG icon sprite.*?<div class="nav-overlay" id="navOverlay" hidden></div>\n', html, re.S)
    if not m:
        fail("không tách được header")
    header = m.group(0)
    html = html.replace(header, "<?php $wwp_full_page = true; include __DIR__ . '/parts/header.php'; ?>\n", 1)
    m = re.search(r'  <!-- ============ FOOTER ============ -->\n  <footer class="footer">.*?<div class="quick".*?\n  </div>\n', html, re.S)
    if not m:
        fail("không tách được footer")
    footer = m.group(0)
    html = html.replace(footer, "<?php include __DIR__ . '/parts/footer.php'; ?>\n", 1)

    for old, new in [
        ('<a class="skip-link"', '<a class="skip-link wwp-h"'),
        ('<div class="topbar">', '<div class="topbar wwp-h">'),
        ('<header class="header" id="header">', '<header class="header wwp-h" id="header">'),
        ('<div class="nav-overlay"', '<div class="nav-overlay wwp-h"'),
    ]:
        if header.count(old) != 1:
            fail(f"header: không thấy {old}")
        header = header.replace(old, new)
    for old, new in [
        ('<footer class="footer">', '<footer class="footer wwp-h">'),
        ('<div class="quick"', '<div class="quick wwp-h"'),
    ]:
        if footer.count(old) != 1:
            fail(f"footer: không thấy {old}")
        footer = footer.replace(old, new)
    # Trang khác: Astra đã có sẵn skip link (#content) → chỉ in skip link của mình ở trang chủ mới
    header = re.sub(r'(  <a class="skip-link wwp-h"[^\n]*\n)',
                    r"<?php if ( ! empty( $wwp_full_page ) ) : ?>\n\1<?php endif; ?>\n", header, count=1)
    head = "<?php defined( 'ABSPATH' ) || exit; /* Tạo tự động bởi wordpress/build.py từ index.html – đừng sửa tay. */ ?>\n"
    return html, head + header, head + footer


# ---------------------------------------------------------------------------
# header.css: CSS của header/footer, khoá trong phạm vi .wwp-h để dùng trên
# mọi trang Astra/Elementor mà không đụng tới nội dung trang và không bị
# CSS của theme đè lên.
# ---------------------------------------------------------------------------
SCOPE = ":where(.wwp-h, .wwp-h *):not(#wwp-x)"
STATE_CLASSES = {"is-open", "is-scrolled", "is-visible", "is-active", "mega-feature", "mega-feature__tag"}  # + class trong wwp_home_mega_feature()


def css_blocks(css):
    """Tách CSS thành danh sách (prelude, body) ở cấp ngoài cùng."""
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0:
            break
        prelude = css[i:j].strip()
        depth, k = 1, j + 1
        while depth:
            if css[k] == "{":
                depth += 1
            elif css[k] == "}":
                depth -= 1
            k += 1
        out.append((prelude, css[j + 1:k - 1]))
        i = k
    return out


def scope_selector(sel, classes):
    sel = sel.strip()
    if sel == "body":
        return ":where(.wwp-h):not(#wwp-x)"
    if re.match(r"(html|body|:root)\b", sel) or ".wwp-home" in sel:
        return None
    if not all(c in classes for c in re.findall(r"\.([A-Za-z0-9_-]+)", sel)):
        return None
    m = re.search(r"(::[a-z-]+(?:\([^)]*\))?)$", sel)
    pseudo = m.group(1) if m else ""
    base = sel[: len(sel) - len(pseudo)]
    return base + SCOPE + pseudo


def scope_css(css, classes):
    out = []
    for prelude, body in css_blocks(css):
        if prelude.startswith("@media") or prelude.startswith("@supports"):
            inner = scope_css(body, classes)
            if inner.strip():
                out.append(f"{prelude} {{\n{inner}}}\n")
        elif prelude.startswith("@keyframes"):
            out.append(f"{prelude.replace('@keyframes ', '@keyframes wwp-')} {{{body}}}\n")
        elif prelude.startswith("@"):
            continue
        elif prelude == ":root":
            # biến màu/khoảng cách chỉ áp trong header/footer, không đụng biến của theme
            out.append(f".wwp-h {{{body}}}\n")
        else:
            sels = [s for s in (scope_selector(x, classes) for x in prelude.split(",")) if s]
            if not sels:
                continue
            if prelude.strip() == "body":  # chữ của header/footer, bỏ nền + margin của body
                body = ";".join(d for d in body.split(";") if d.strip() and not re.match(r"\s*(background|margin)", d))
            out.append(f"{', '.join(sels)} {{{body}}}\n")
    return "".join(out)


def build_header_css(css, parts_html):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    classes = set(STATE_CLASSES)
    for attr in re.findall(r'class="([^"]*)"', parts_html):
        classes.update(attr.split())
    keyframes = re.findall(r"@keyframes\s+([A-Za-z0-9_-]+)", css)
    body = scope_css(css, classes)
    for name in keyframes:  # tránh trùng tên animation với theme
        body = re.sub(rf"(animation[^;{{}}]*?)\b{name}\b", rf"\1wwp-{name}", body)
    prelude = (
        "/* WWP – header + footer dùng chung toàn site. Tạo tự động bởi wordpress/build.py – đừng sửa tay. */\n"
        f":where(.wwp-h, .wwp-h *):not(#wwp-x), {SCOPE}::before, {SCOPE}::after {{ box-sizing: border-box; }}\n"
        ":where(.wwp-h a, .wwp-h button, .wwp-h ul, .wwp-h ol, .wwp-h li, .wwp-h h3, .wwp-h h4, .wwp-h p, .wwp-h nav, .wwp-h img, .wwp-h svg):not(#wwp-x) "
        "{ margin: 0; padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; outline-offset: 2px; "
        "font: inherit; color: inherit; line-height: inherit; letter-spacing: normal; text-transform: none; text-decoration: none; "
        "text-shadow: none; list-style: none; min-height: 0; float: none; }\n"
    )
    extra = (
        "/* Thanh quản trị WordPress */\n"
        f".admin-bar .header{SCOPE} {{ top: 32px; }}\n"
        f"@media (max-width: 782px) {{ .admin-bar .header{SCOPE} {{ top: 46px; }} }}\n"
        f"@media (max-width: 600px) {{ .admin-bar .header{SCOPE} {{ top: 0; }} }}\n"
        "/* Site đã có thanh liên hệ nổi (giuseart-nav) → ẩn nút gọi/Zalo trùng của header mới */\n"
        f"body:has(.giuseart-nav) .quick{SCOPE} {{ display: none; }}\n"
        "body:has(.nav.is-open) .giuseart-nav { display: none; }\n"
    )
    out = prelude + body + extra
    # Astra đặt html { font-size: 91.2% } → đổi rem sang px để header giữ đúng kích thước
    out = re.sub(r"(?<![\w.-])(\d*\.?\d+)rem\b", lambda m: f"{float(m.group(1)) * 16:g}px", out)
    return out


def build_header_js(js):
    """main.js rút gọn cho các trang khác: chỉ phần header/menu, ngôn ngữ, năm ở footer."""
    a = js.find("  /* ---------- Tabs")
    b = js.find("  /* ---------- Footer year")
    c = js.find("  // YouTube")
    if min(a, b, c) < 0:
        fail("không tách được header.js từ main.js (thiếu mốc comment)")
    return js[:a] + js[b:c] + "})();\n"


def assemble_page(index_html, src, name):
    """Ghép nội dung pages/<name>.html vào khung (head, header, footer) của index.html."""
    meta = dict(re.findall(r"<!-- @(title|description) (.*?) -->", src))
    body = re.sub(r"^<!--(?! @section).*?-->\n", "", src, flags=re.S | re.M).lstrip("\n")  # bỏ comment ghi chú ở cột 0

    def include_section(m):
        sid = m.group(1)
        sec = re.search(
            rf'(?:    <!-- =+[^\n]*-->\n)?    <section\b[^>]*\bid="{sid}"[^>]*>.*?\n    </section>\n',
            index_html, re.S)
        if not sec:
            fail(f"pages/{name}.html: không thấy section #{sid} trong index.html")
        return sec.group(0)
    body = re.sub(r"[ ]*<!-- @section ([a-z0-9-]+) -->\n?", include_section, body)

    html = replace_once(index_html, r'(<main id="main">\n).*?(  </main>)',
                        lambda m: m.group(1) + body.rstrip() + "\n" + m.group(2), "<main>")
    if "title" in meta:
        html = replace_once(html, r"<title>.*?</title>", lambda m: f"<title>{meta['title']}</title>", "<title>")
    if "description" in meta:
        html = replace_once(html, r'<meta name="description" content="[^"]*"',
                            lambda m: f'<meta name="description" content="{meta["description"]}"', "meta description")
    return html.replace("<head>\n", f"<head>\n  <!-- Tạo tự động từ pages/{name}.html bởi wordpress/build.py – đừng sửa tay. -->\n", 1)


def used_images(*texts):
    names = set()
    for t in texts:
        names.update(re.findall(r"img/([A-Za-z0-9_.-]+\.(?:jpe?g|png|webp|svg|gif))", t))
    return names


def main():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    template, header_part, footer_part = build_template(html)

    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(SRC_PLUGIN, OUT)
    (OUT / "templates" / "home.php").write_text(template, encoding="utf-8", newline="\n")
    (OUT / "templates" / "parts" / "header.php").write_text(header_part, encoding="utf-8", newline="\n")
    (OUT / "templates" / "parts" / "footer.php").write_text(footer_part, encoding="utf-8", newline="\n")

    # Trang con: pages/<tên>.html → <tên>.html (xem thử) + templates/<tên>.php
    pages = [(src.stem, src.read_text(encoding="utf-8")) for src in sorted((ROOT / "pages").glob("*.html"))]
    routes = {"/": "index.html"}
    for name, src in pages:
        m = re.search(r"<!-- @route (\S+) -->", src)
        if m:
            routes[m.group(1)] = f"{name}.html"

    def local_links(page_html):
        """Bản xem thử: link https://wwpath.vn/<route> của các trang đã dựng → file .html cục bộ."""
        def sub(m):
            target = routes.get(m.group(1))
            return f'href="{target}{m.group(2) or ""}"' if target else m.group(0)
        return re.sub(r'href="https://wwpath\.vn(/[^"#]*)(#[^"]*)?"', sub, page_html)

    for name, src in pages:
        page_html = assemble_page(html, src, name)
        page_tpl, _, _ = build_template(page_html, is_home=False)
        (OUT / "templates" / f"{name}.php").write_text(page_tpl, encoding="utf-8", newline="\n")
        (ROOT / f"{name}.html").write_text(local_links(page_html), encoding="utf-8", newline="\n")

    (OUT / "assets" / "css").mkdir(parents=True, exist_ok=True)
    (OUT / "assets" / "js").mkdir(parents=True, exist_ok=True)
    css = (ROOT / "assets" / "css" / "style.css").read_text(encoding="utf-8")
    js = (ROOT / "assets" / "js" / "main.js").read_text(encoding="utf-8")
    shutil.copy2(ROOT / "assets" / "css" / "style.css", OUT / "assets" / "css" / "style.css")
    shutil.copy2(ROOT / "assets" / "js" / "main.js", OUT / "assets" / "js" / "main.js")
    (OUT / "assets" / "css" / "header.css").write_text(build_header_css(css, header_part + footer_part), encoding="utf-8", newline="\n")
    (OUT / "assets" / "js" / "header.js").write_text(build_header_js(js), encoding="utf-8", newline="\n")

    php_text = "".join(p.read_text(encoding="utf-8") for p in OUT.rglob("*.php"))
    images = used_images(template, css, php_text)
    img_dir = OUT / "assets" / "img"
    img_dir.mkdir(parents=True, exist_ok=True)
    missing = []
    for name in sorted(images):
        src = ROOT / "assets" / "img" / name
        if src.exists():
            shutil.copy2(src, img_dir / name)
        else:
            missing.append(name)
    if missing:
        fail("thiếu ảnh: " + ", ".join(missing))

    zip_path = DIST / "wwp-home.zip"
    if zip_path.exists():
        zip_path.unlink()
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(OUT.rglob("*")):
            if f.is_file():
                z.write(f, Path("wwp-home") / f.relative_to(OUT))

    size = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file())
    print(f"[build] OK: {zip_path}  ({len(images)} ảnh, {size / 1024 / 1024:.1f} MB trước nén, zip {zip_path.stat().st_size / 1024 / 1024:.1f} MB)")


if __name__ == "__main__":
    main()
