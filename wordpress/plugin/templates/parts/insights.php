<?php
/**
 * WWP Insights – bài viết lấy từ chuyên mục (Settings → WWP Trang chủ).
 * Bố cục giữ đúng bản thiết kế: tab 1–2 "1 bài lớn + 2 bài nhỏ", tab 3 lưới 3 bài,
 * tab 4 "1 bài lớn + danh sách", tab 5 Video & Podcast cố định.
 */
defined( 'ABSPATH' ) || exit;

$wwp_tabs = wwp_home_tabs();

/** Một thẻ bài viết. $big = thẻ lớn có tóm tắt. */
$wwp_card = function ( $post, $tab, $big = false, $first = false ) {
	$attr = $first ? array( 'fetchpriority' => 'high', 'loading' => 'eager' ) : array( 'loading' => 'lazy' );
	$cat  = wwp_home_post_cat( $post, $tab );
	?>
	<article class="post<?php echo $big ? ' post--big' : ''; ?>">
		<div class="post__img"><?php echo wwp_home_post_img( $post, $attr ); // phpcs:ignore ?><?php if ( $cat ) : ?><span class="post__cat"><?php echo esc_html( $cat ); ?></span><?php endif; ?></div>
		<div class="post__body">
			<p class="post__date"><?php if ( $big ) : ?><svg class="ic ic--sm"><use href="#i-clock"/></svg><?php endif; ?><?php echo esc_html( get_the_date( 'd/m/Y', $post ) ); ?></p>
			<h3><a href="<?php echo esc_url( get_permalink( $post ) ); ?>"><?php echo esc_html( get_the_title( $post ) ); ?></a></h3>
			<?php if ( $big ) : ?><p><?php echo esc_html( wwp_home_excerpt( $post ) ); ?></p><?php endif; ?>
		</div>
	</article>
	<?php
};

$wwp_empty = function () {
	echo '<p class="insights-empty">Chuyên mục đang được cập nhật bài viết.</p>';
};
?>
    <!-- ============ HERO: WWP INSIGHTS (bài viết từ WordPress) ============ -->
    <section class="hero-insights" id="insights" aria-labelledby="insights-title">
      <div class="container">
        <div class="section-head section-head--row hero-insights__head">
          <div>
            <h2 class="hero-insights__title" id="insights-title">Góc nhìn chuyên sâu cho quyết định chiến lược</h2>
            <p class="hero-insights__lead">Cập nhật liên tục phân tích thị trường, chính sách di trú, Visa Bulletin và cẩm nang định cư – đầu tư Mỹ từ đội ngũ chuyên gia Worldwide Path.</p>
          </div>
          <a href="<?php echo esc_url( home_url( '/tin-tuc/' ) ); ?>" class="link-arrow">Tất cả bài viết<svg class="ic"><use href="#i-arrow"/></svg></a>
        </div>

        <div class="tabs" data-tabs>
          <div class="tabs__list" role="tablist" aria-label="Chuyên mục WWP Insights">
            <?php $i = 0; foreach ( $wwp_tabs as $tab => $info ) : ?>
            <button role="tab" id="tab-<?php echo esc_attr( $tab ); ?>" aria-controls="panel-<?php echo esc_attr( $tab ); ?>" aria-selected="<?php echo 0 === $i ? 'true' : 'false'; ?>"<?php echo 0 === $i ? '' : ' tabindex="-1"'; ?> data-tab="<?php echo esc_attr( $tab ); ?>"><?php echo esc_html( $info['label'] ); ?></button>
            <?php $i++; endforeach; ?>
            <button role="tab" id="tab-media" aria-controls="panel-media" aria-selected="false" tabindex="-1" data-tab="media">Video &amp; Podcast</button>
          </div>

          <?php foreach ( array( 'market', 'policy' ) as $n => $tab ) : $posts = wwp_home_posts( $tab, 3 ); ?>
          <div class="tabs__panel" role="tabpanel" id="panel-<?php echo esc_attr( $tab ); ?>" aria-labelledby="tab-<?php echo esc_attr( $tab ); ?>"<?php echo 0 === $n ? '' : ' hidden'; ?>>
            <?php if ( $posts ) : ?>
            <div class="posts posts--feature">
              <?php foreach ( $posts as $k => $p ) { $wwp_card( $p, $tab, 0 === $k, 0 === $n && 0 === $k ); } ?>
            </div>
            <?php else : $wwp_empty(); endif; ?>
          </div>
          <?php endforeach; ?>

          <?php $posts = wwp_home_posts( 'expert', 3 ); ?>
          <div class="tabs__panel" role="tabpanel" id="panel-expert" aria-labelledby="tab-expert" hidden>
            <?php if ( $posts ) : ?>
            <div class="posts">
              <?php foreach ( $posts as $p ) { $wwp_card( $p, 'expert' ); } ?>
            </div>
            <?php else : $wwp_empty(); endif; ?>
          </div>

          <?php $posts = wwp_home_posts( 'guide', 6 ); ?>
          <div class="tabs__panel" role="tabpanel" id="panel-guide" aria-labelledby="tab-guide" hidden>
            <?php if ( $posts ) : ?>
            <div class="guide-wrap">
              <?php $wwp_card( array_shift( $posts ), 'guide', true ); ?>
              <?php if ( $posts ) : ?>
              <ul class="guides">
                <?php foreach ( $posts as $p ) : ?>
                <li><a href="<?php echo esc_url( get_permalink( $p ) ); ?>"><svg class="ic"><use href="#i-book"/></svg><span><b><?php echo esc_html( get_the_title( $p ) ); ?></b><small><?php echo esc_html( wwp_home_post_cat( $p, 'guide' ) ); ?> · <?php echo esc_html( get_the_date( 'd/m/Y', $p ) ); ?></small></span></a></li>
                <?php endforeach; ?>
              </ul>
              <?php endif; ?>
            </div>
            <?php else : $wwp_empty(); endif; ?>
          </div>

          <div class="tabs__panel" role="tabpanel" id="panel-media" aria-labelledby="tab-media" hidden>
            <div class="wshow">
              <a href="https://www.youtube.com/@worldwidepath" class="wshow__main" target="_blank" rel="noopener" style="background-image:url('<?php echo esc_url( wwp_home_asset( 'img/event-iiusa-3.jpg' ) ); ?>')">
                <span class="wshow__brand">The W Show</span>
                <span class="wshow__play"><svg class="ic"><use href="#i-play"/></svg></span>
                <span class="wshow__title">Talkshow định cư &amp; đầu tư cùng chuyên gia Worldwide Path</span>
              </a>
              <ul class="wshow__list">
                <li><a href="https://www.youtube.com/@worldwidepath" target="_blank" rel="noopener"><svg class="ic"><use href="#i-yt"/></svg><span><b>Kênh YouTube Worldwide Path</b><small>Video</small></span></a></li>
                <li><a href="https://www.tiktok.com/@worldwide_path" target="_blank" rel="noopener"><svg class="ic"><use href="#i-tiktok"/></svg><span><b>Worldwide Path trên TikTok</b><small>Video ngắn</small></span></a></li>
                <li><a href="https://www.facebook.com/tuvandautudinhcuwwp" target="_blank" rel="noopener"><svg class="ic"><use href="#i-mic"/></svg><span><b>Livestream &amp; Podcast</b><small>Facebook</small></span></a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
