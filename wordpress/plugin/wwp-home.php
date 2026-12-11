<?php
/**
 * Plugin Name: WWP – Trang chủ mới
 * Description: Giao diện trang chủ mới và trang Giới thiệu của Worldwide Path dưới dạng mẫu trang (page template), kèm tuỳ chọn dùng header + footer mới cho toàn site. Bài viết WWP Insights lấy từ chuyên mục có sẵn, form đặt lịch dùng Contact Form 7.
 * Version:     1.4.0
 * Author:      Worldwide Path
 * Text Domain: wwp-home
 * Requires PHP: 7.4
 */

defined( 'ABSPATH' ) || exit;

define( 'WWP_HOME_VERSION', '1.4.0' );
define( 'WWP_HOME_DIR', plugin_dir_path( __FILE__ ) );
define( 'WWP_HOME_URL', plugin_dir_url( __FILE__ ) );
define( 'WWP_HOME_TEMPLATE', 'wwp-home-template' );
define( 'WWP_HOME_OPTION', 'wwp_home_settings' );

/* -------------------------------------------------------------------------
 * 1. Đăng ký các mẫu trang (hiện trong ô Template khi sửa Page). Mọi mẫu dùng
 *    chung header/footer (templates/parts/) và style.css + main.js.
 * ---------------------------------------------------------------------- */
function wwp_home_templates() {
	return array(
		WWP_HOME_TEMPLATE    => array( 'label' => 'Trang chủ WWP mới', 'file' => 'home.php' ),
		'wwp-about-template' => array( 'label' => 'Giới thiệu WWP',    'file' => 'gioi-thieu.php' ),
		'wwp-story-jaclyn'   => array( 'label' => 'Câu chuyện Jaclyn Do',  'file' => 'jaclyn-do.php' ),
		'wwp-story-sean'     => array( 'label' => 'Câu chuyện Sean Truong', 'file' => 'sean-truong.php' ),
		'wwp-dinh-cu-my'     => array( 'label' => 'Định cư Mỹ (6 chương trình)', 'file' => 'dinh-cu-my.php' ),
	);
}

add_filter( 'theme_page_templates', function ( $templates ) {
	foreach ( wwp_home_templates() as $slug => $tpl ) {
		$templates[ $slug ] = $tpl['label'];
	}
	return $templates;
} );

/** Mẫu trang WWP của trang hiện tại (slug), hoặc '' nếu không dùng mẫu nào của plugin. */
function wwp_home_current_template() {
	if ( ! is_singular( 'page' ) ) {
		return '';
	}
	$slug = get_page_template_slug( get_queried_object_id() );
	return isset( wwp_home_templates()[ $slug ] ) ? $slug : '';
}

/** Trang hiện tại có dùng một mẫu trang của plugin (trang chủ mới, giới thiệu…) không? */
function wwp_home_is_active() {
	return '' !== wwp_home_current_template();
}

add_filter( 'template_include', function ( $template ) {
	$slug = wwp_home_current_template();
	return $slug ? WWP_HOME_DIR . 'templates/' . wwp_home_templates()[ $slug ]['file'] : $template;
}, 99 );

/** Đường dẫn tới file trong thư mục assets của plugin. */
function wwp_home_asset( $path ) {
	return WWP_HOME_URL . 'assets/' . ltrim( $path, '/' );
}

/* -------------------------------------------------------------------------
 * 2. CSS / JS: chỉ nạp ở trang dùng mẫu mới, và gỡ CSS của theme (Astra,
 *    Elementor…) để không đè lên giao diện. Script của plugin khác (Rank Math,
 *    LiteSpeed, analytics…) vẫn giữ nguyên.
 * ---------------------------------------------------------------------- */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! wwp_home_is_active() ) {
		return;
	}
	wp_enqueue_style( 'wwp-home-fonts', 'https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,400&display=swap', array(), null );
	wp_enqueue_style( 'wwp-home', wwp_home_asset( 'css/style.css' ), array(), WWP_HOME_VERSION );
	wp_enqueue_style( 'wwp-home-wp', wwp_home_asset( 'css/wp.css' ), array( 'wwp-home' ), WWP_HOME_VERSION );
	// Thanh liên hệ nổi (.giuseart-nav, in bởi Elementor Custom Code): CSS gốc ở Astra Child bị gỡ trên trang này.
	wp_enqueue_style( 'wwp-home-cta', wwp_home_asset( 'css/cta.css' ), array(), WWP_HOME_VERSION );
	wp_enqueue_script( 'wwp-home', wwp_home_asset( 'js/main.js' ), array(), WWP_HOME_VERSION, true );
}, 20 );

add_action( 'wp_enqueue_scripts', function () {
	if ( ! wwp_home_is_active() ) {
		return;
	}
	// Chỉ giữ lại các style này; mọi style khác (theme, page builder, block…) bị gỡ ở trang chủ mới.
	$keep = apply_filters( 'wwp_home_keep_styles', array(
		'wwp-home-fonts', 'wwp-home', 'wwp-home-wp', 'wwp-home-cta', 'wp-emoji-styles',
		'contact-form-7', 'admin-bar', 'dashicons',
	) );
	$styles = wp_styles();
	foreach ( (array) $styles->queue as $handle ) {
		if ( ! in_array( $handle, $keep, true ) ) {
			wp_dequeue_style( $handle );
		}
	}
	// JS giao diện của Astra không cần ở trang này.
	foreach ( array( 'astra-theme-js', 'astra-flexibility', 'astra-mobile-cart', 'astra-addon-js', 'astra-dom-purify' ) as $handle ) {
		wp_dequeue_script( $handle );
	}
}, 9999 );

// main.js chạy sau khi DOM sẵn sàng.
add_filter( 'script_loader_tag', function ( $tag, $handle ) {
	return in_array( $handle, array( 'wwp-home', 'wwp-home-header' ), true ) ? str_replace( ' src=', ' defer src=', $tag ) : $tag;
}, 10, 2 );

// Không cho Astra / WordPress chèn CSS inline toàn cục vào trang chủ mới.
add_action( 'wp', function () {
	if ( wwp_home_is_active() ) {
		remove_action( 'wp_enqueue_scripts', 'wp_enqueue_global_styles' );
		remove_action( 'wp_footer', 'wp_enqueue_global_styles', 1 );
		remove_action( 'wp_body_open', 'wp_global_styles_render_svg_filters' );
	}
} );

/* -------------------------------------------------------------------------
 * 2b. Header + footer mới cho toàn site (Settings → WWP Trang chủ → "Toàn site").
 *     Thay header/footer của Astra qua hook astra_header / astra_footer; nội dung
 *     (body) của các trang giữ nguyên. CSS riêng header.css chỉ tác động bên trong
 *     header/footer mới (class .wwp-h) nên không làm vỡ giao diện trang.
 * ---------------------------------------------------------------------- */

/** Trang hiện tại (không phải trang chủ mới) có dùng header/footer mới không? */
function wwp_home_sitewide_active() {
	if ( is_admin() || wwp_home_is_active() ) {
		return false;
	}
	$settings = wwp_home_settings();
	$on       = isset( $settings['header_mode'] ) && 'all' === $settings['header_mode'];
	return (bool) apply_filters( 'wwp_home_sitewide_header', $on );
}

/** In một phần giao diện dùng chung (templates/parts/header.php, footer.php). */
function wwp_home_part( $name ) {
	$wwp_full_page = false; // trang khác: Astra đã có skip link riêng
	include WWP_HOME_DIR . 'templates/parts/' . $name . '.php';
}

add_action( 'template_redirect', function () {
	if ( ! wwp_home_sitewide_active() ) {
		return;
	}
	remove_all_actions( 'astra_header' );
	remove_all_actions( 'astra_footer' );
	add_action( 'astra_header', function () { wwp_home_part( 'header' ); } );
	add_action( 'astra_footer', function () { wwp_home_part( 'footer' ); } );
	add_filter( 'body_class', function ( $classes ) {
		$classes[] = 'wwp-site-header';
		return $classes;
	} );
} );

add_action( 'wp_enqueue_scripts', function () {
	if ( ! wwp_home_sitewide_active() ) {
		return;
	}
	wp_enqueue_style( 'wwp-home-fonts', 'https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,400&display=swap', array(), null );
	wp_enqueue_style( 'wwp-home-header', wwp_home_asset( 'css/header.css' ), array(), WWP_HOME_VERSION );
	wp_enqueue_script( 'wwp-home-header', wwp_home_asset( 'js/header.js' ), array(), WWP_HOME_VERSION, true );
}, 20 );

/* -------------------------------------------------------------------------
 * 3. Cài đặt: Settings → WWP Trang chủ
 * ---------------------------------------------------------------------- */

/** Các tab WWP Insights lấy bài từ chuyên mục (tab "Video & Podcast" là nội dung cố định). */
function wwp_home_tabs() {
	return array(
		'market' => array( 'label' => 'Phân tích thị trường',       'default' => 'du-an-tai-my' ),
		'policy' => array( 'label' => 'Chính sách & Visa Bulletin', 'default' => 'lich-visa-hang-thang' ),
		'expert' => array( 'label' => 'Góc nhìn chuyên gia',        'default' => 'dinh-cu-my' ),
		'guide'  => array( 'label' => 'Cẩm nang định cư – đầu tư',  'default' => 'hau-dinh-cu-my' ),
	);
}

/** Slug chuyên mục mặc định: 4 tab Insights + "Sự kiện đã tổ chức". */
function wwp_home_cat_defaults() {
	$defaults = array();
	foreach ( wwp_home_tabs() as $tab => $info ) {
		$defaults[ $tab ] = $info['default'];
	}
	$defaults['events'] = 'event-hoi-thao';
	return $defaults;
}

/** Ô "Sự kiện sắp diễn ra" mặc định (khi chưa lưu cài đặt). */
function wwp_home_events_default() {
	return "20/12/2026 | Hội thảo: Đầu tư EB-5 năm 2027 | TP. Hồ Chí Minh | 09:00\n"
		. "10/01/2027 | Gặp gỡ luật sư di trú Mỹ – EB-1A & EB-1C | Đà Nẵng | 14:00\n"
		. "24/01/2027 | Webinar: An cư & giáo dục cho con tại Mỹ | Trực tuyến | 20:00";
}

/**
 * Sự kiện sắp diễn ra, đọc từ cài đặt. Mỗi dòng:
 *   Ngày (dd/mm/yyyy) | Tên sự kiện | Địa điểm | Giờ | Link đăng ký (không bắt buộc)
 * Sự kiện đã qua ngày tự ẩn; sắp xếp theo ngày gần nhất.
 */
function wwp_home_upcoming_events() {
	$settings = wwp_home_settings();
	$raw      = isset( $settings['events'] ) ? $settings['events'] : wwp_home_events_default();
	$today    = current_time( 'Y-m-d' );
	$host     = wp_parse_url( home_url(), PHP_URL_HOST );
	$out      = array();
	foreach ( preg_split( '/\r\n|\r|\n/', (string) $raw ) as $line ) {
		$cols = array_map( 'trim', explode( '|', $line ) );
		if ( count( $cols ) < 2 || ! preg_match( '#^(\d{1,2})/(\d{1,2})/(\d{4})$#', $cols[0], $d ) ) {
			continue;
		}
		$date = sprintf( '%04d-%02d-%02d', $d[3], $d[2], $d[1] );
		if ( $date < $today ) {
			continue;
		}
		$link  = ( isset( $cols[4] ) && '' !== $cols[4] ) ? $cols[4] : '#lien-he';
		$out[] = array(
			'date'     => $date,
			'day'      => sprintf( '%02d', $d[1] ),
			'month'    => sprintf( '%02d', $d[2] ),
			'title'    => $cols[1],
			'place'    => isset( $cols[2] ) ? $cols[2] : '',
			'time'     => isset( $cols[3] ) ? $cols[3] : '',
			'link'     => $link,
			'external' => 0 === strpos( $link, 'http' ) && false === strpos( $link, (string) $host ),
		);
	}
	usort( $out, function ( $a, $b ) {
		return strcmp( $a['date'], $b['date'] );
	} );
	return $out;
}

function wwp_home_settings() {
	$saved = get_option( WWP_HOME_OPTION, array() );
	return is_array( $saved ) ? $saved : array();
}

/** ID chuyên mục của một tab: lấy từ cài đặt, nếu chưa chọn thì dùng chuyên mục mặc định theo slug. */
function wwp_home_tab_category( $tab ) {
	$settings = wwp_home_settings();
	if ( ! empty( $settings[ 'cat_' . $tab ] ) ) {
		return (int) $settings[ 'cat_' . $tab ];
	}
	$defaults = wwp_home_cat_defaults();
	if ( empty( $defaults[ $tab ] ) ) {
		return 0;
	}
	$term = get_category_by_slug( $defaults[ $tab ] );
	return $term ? (int) $term->term_id : 0;
}

add_action( 'admin_menu', function () {
	add_options_page( 'WWP Trang chủ', 'WWP Trang chủ', 'manage_options', 'wwp-home', 'wwp_home_settings_page' );
} );

add_action( 'admin_init', function () {
	register_setting( 'wwp_home', WWP_HOME_OPTION, array(
		'type'              => 'array',
		'sanitize_callback' => function ( $input ) {
			$clean = array();
			foreach ( array_keys( wwp_home_cat_defaults() ) as $tab ) {
				$clean[ 'cat_' . $tab ] = isset( $input[ 'cat_' . $tab ] ) ? absint( $input[ 'cat_' . $tab ] ) : 0;
			}
			$clean['cf7_id']      = isset( $input['cf7_id'] ) ? sanitize_text_field( $input['cf7_id'] ) : '';
			$clean['events']      = isset( $input['events'] ) ? sanitize_textarea_field( $input['events'] ) : '';
			$clean['header_mode'] = ( isset( $input['header_mode'] ) && 'all' === $input['header_mode'] ) ? 'all' : 'off';
			return $clean;
		},
	) );
} );

function wwp_home_settings_page() {
	$settings = wwp_home_settings();
	?>
	<div class="wrap">
		<h1>WWP – Trang chủ mới</h1>
		<p>Trang nào chọn mẫu <strong>“Trang chủ WWP mới”</strong> (Pages → sửa trang → Template) sẽ hiển thị giao diện này.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'wwp_home' ); ?>
			<h2>Header + footer mới</h2>
			<?php $mode = isset( $settings['header_mode'] ) ? $settings['header_mode'] : 'off'; ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Dùng header + footer mới ở</th>
					<td>
						<fieldset>
							<label><input type="radio" name="<?php echo esc_attr( WWP_HOME_OPTION ); ?>[header_mode]" value="off" <?php checked( $mode, 'off' ); ?> /> Chỉ trang chủ mới <span class="description">(các trang khác giữ header/footer Astra cũ)</span></label><br />
							<label><input type="radio" name="<?php echo esc_attr( WWP_HOME_OPTION ); ?>[header_mode]" value="all" <?php checked( $mode, 'all' ); ?> /> <strong>Toàn site</strong> <span class="description">(mọi trang dùng header/footer mới, nội dung trang giữ nguyên)</span></label>
						</fieldset>
						<p class="description">Sau khi đổi, nhớ <strong>LiteSpeed Cache → Purge All</strong>. Muốn quay lại như cũ chỉ cần chọn “Chỉ trang chủ mới”.</p>
					</td>
				</tr>
			</table>
			<h2>WWP Insights – chuyên mục cho từng tab</h2>
			<table class="form-table" role="presentation">
				<?php foreach ( wwp_home_tabs() as $tab => $info ) : ?>
					<tr>
						<th scope="row"><label for="wwp-cat-<?php echo esc_attr( $tab ); ?>"><?php echo esc_html( $info['label'] ); ?></label></th>
						<td>
							<?php
							wp_dropdown_categories( array(
								'name'            => WWP_HOME_OPTION . '[cat_' . $tab . ']',
								'id'              => 'wwp-cat-' . $tab,
								'selected'        => wwp_home_tab_category( $tab ),
								'hierarchical'    => true,
								'show_count'      => true,
								'hide_empty'      => false,
								'show_option_none'  => '— Chọn chuyên mục —',
								'option_none_value' => 0,
							) );
							?>
						</td>
					</tr>
				<?php endforeach; ?>
			</table>

			<h2>Sự kiện &amp; Hội thảo</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="wwp-events">Sự kiện sắp diễn ra</label></th>
					<td>
						<textarea id="wwp-events" class="large-text code" rows="8" name="<?php echo esc_attr( WWP_HOME_OPTION ); ?>[events]"><?php echo esc_textarea( isset( $settings['events'] ) ? $settings['events'] : wwp_home_events_default() ); ?></textarea>
						<p class="description">Mỗi dòng 1 sự kiện: <code>Ngày | Tên sự kiện | Địa điểm | Giờ | Link đăng ký</code><br />
						Ví dụ: <code>20/12/2026 | Hội thảo: Đầu tư EB-5 năm 2027 | TP. Hồ Chí Minh | 09:00 | https://wwpath.vn/event-hoi-thao/</code><br />
						Link để trống → nút “Đăng ký” trỏ tới form tư vấn trên trang chủ. Sự kiện đã qua ngày tự ẩn, tự sắp theo ngày gần nhất.</p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="wwp-cat-events">Sự kiện đã tổ chức</label></th>
					<td>
						<?php
						wp_dropdown_categories( array(
							'name'              => WWP_HOME_OPTION . '[cat_events]',
							'id'                => 'wwp-cat-events',
							'selected'          => wwp_home_tab_category( 'events' ),
							'hierarchical'      => true,
							'show_count'        => true,
							'hide_empty'        => false,
							'show_option_none'  => '— Chọn chuyên mục —',
							'option_none_value' => 0,
						) );
						?>
						<p class="description">Hiện 3 bài mới nhất (ảnh đại diện + tiêu đề) của chuyên mục này. Đăng bài sự kiện mới vào chuyên mục là trang chủ tự cập nhật.</p>
					</td>
				</tr>
			</table>

			<h2>Form “Đặt lịch tư vấn riêng” (Contact Form 7)</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="wwp-cf7">ID form Contact Form 7</label></th>
					<td>
						<input type="text" id="wwp-cf7" class="regular-text" name="<?php echo esc_attr( WWP_HOME_OPTION ); ?>[cf7_id]" value="<?php echo esc_attr( isset( $settings['cf7_id'] ) ? $settings['cf7_id'] : '' ); ?>" placeholder="vd: 1a2b3c4 hoặc 1234" />
						<p class="description">Lấy trong shortcode của form, ví dụ <code>[contact-form-7 id="<strong>1a2b3c4</strong>" title="…"]</code> → nhập <code>1a2b3c4</code>.</p>
					</td>
				</tr>
			</table>
			<?php submit_button( 'Lưu cài đặt' ); ?>
		</form>
	</div>
	<?php
}

add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), function ( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=wwp-home' ) ) . '">Cài đặt</a>' );
	return $links;
} );

/* -------------------------------------------------------------------------
 * 4. Contact Form 7
 * ---------------------------------------------------------------------- */

/** HTML form đặt lịch: shortcode CF7 theo ID trong cài đặt. */
function wwp_home_form() {
	$settings = wwp_home_settings();
	$id       = isset( $settings['cf7_id'] ) ? trim( $settings['cf7_id'] ) : '';
	if ( '' === $id || ! shortcode_exists( 'contact-form-7' ) ) {
		if ( current_user_can( 'manage_options' ) ) {
			return '<p class="form__notice">Chưa gắn form Contact Form 7. Vào <a href="' . esc_url( admin_url( 'options-general.php?page=wwp-home' ) ) . '">Settings → WWP Trang chủ</a> để nhập ID form.</p>';
		}
		return '<p class="form__notice">Vui lòng gọi hotline hoặc nhắn Zalo để được tư vấn.</p>';
	}
	return do_shortcode( '[contact-form-7 id="' . esc_attr( $id ) . '" html_class="wwp-cf7"]' );
}

// Tắt tự chèn <p>/<br> của CF7 ở trang chủ mới để form giữ đúng bố cục.
add_filter( 'wpcf7_autop_or_not', function ( $autop ) {
	return wwp_home_is_active() ? false : $autop;
} );

/* -------------------------------------------------------------------------
 * 5. WWP Insights – helpers dùng trong template
 * ---------------------------------------------------------------------- */

/** Lấy bài mới nhất của một tab. */
function wwp_home_posts( $tab, $count ) {
	$cat = wwp_home_tab_category( $tab );
	if ( ! $cat ) {
		return array();
	}
	return get_posts( array(
		'cat'                 => $cat,
		'posts_per_page'      => $count,
		'post_status'         => 'publish',
		'ignore_sticky_posts' => true,
		'no_found_rows'       => true,
	) );
}

/** Tên chuyên mục hiển thị trên ảnh: chuyên mục chính (Rank Math) nếu có, không thì chuyên mục của tab. */
function wwp_home_post_cat( $post, $tab ) {
	$primary = (int) get_post_meta( $post->ID, 'rank_math_primary_category', true );
	$term    = $primary ? get_term( $primary, 'category' ) : null;
	if ( ! $term || is_wp_error( $term ) ) {
		$term = get_term( wwp_home_tab_category( $tab ), 'category' );
	}
	return ( $term && ! is_wp_error( $term ) ) ? $term->name : '';
}

/** Ảnh đại diện; bài không có ảnh thì dùng ảnh mặc định. */
function wwp_home_post_img( $post, $attr = array() ) {
	$alt = get_the_title( $post );
	if ( has_post_thumbnail( $post ) ) {
		return get_the_post_thumbnail( $post, 'large', array_merge( array( 'alt' => $alt ), $attr ) );
	}
	$extra = '';
	foreach ( $attr as $k => $v ) {
		$extra .= ' ' . esc_attr( $k ) . '="' . esc_attr( $v ) . '"';
	}
	return '<img src="' . esc_url( wwp_home_asset( 'img/eco-dinh-cu-my.jpg' ) ) . '" alt="' . esc_attr( $alt ) . '" width="1000" height="667"' . $extra . ' />';
}

/** Ô "Mới nhất" trong mega menu WWP Insights: bài mới nhất của tab Chính sách & Visa Bulletin. */
function wwp_home_mega_feature() {
	$posts = wwp_home_posts( 'policy', 1 );
	if ( ! $posts ) {
		return;
	}
	$post = $posts[0];
	$bg   = get_the_post_thumbnail_url( $post, 'large' );
	if ( ! $bg ) {
		$bg = wwp_home_asset( 'img/news-visa-bulletin.jpg' );
	}
	printf(
		'<a href="%1$s" class="mega-feature" style="background-image:url(\'%2$s\')"><span class="mega-feature__tag">Mới nhất</span><b>%3$s</b><small>%4$s</small></a>',
		esc_url( get_permalink( $post ) ),
		esc_url( $bg ),
		esc_html( get_the_title( $post ) ),
		esc_html( wwp_home_post_cat( $post, 'policy' ) )
	);
}

/** Đoạn tóm tắt ngắn cho bài lớn. */
function wwp_home_excerpt( $post, $words = 32 ) {
	$text = has_excerpt( $post ) ? get_the_excerpt( $post ) : wp_strip_all_tags( strip_shortcodes( $post->post_content ) );
	return wp_trim_words( $text, $words, '…' );
}
