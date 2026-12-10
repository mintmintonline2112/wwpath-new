<?php
/**
 * Sự kiện & Hội thảo.
 * - "Sự kiện sắp diễn ra": nhập ở Settings → WWP Trang chủ (mỗi dòng 1 sự kiện), tự ẩn khi đã qua ngày.
 * - "Sự kiện đã tổ chức": 3 bài mới nhất của chuyên mục sự kiện (mặc định "Event - Hội thảo").
 */
defined( 'ABSPATH' ) || exit;

$wwp_upcoming = wwp_home_upcoming_events();
$wwp_past     = wwp_home_posts( 'events', 3 );
?>
    <section class="section" id="su-kien">
      <div class="container">
        <div class="section-head section-head--row reveal">
          <div>
            <h2 class="h2">Sự kiện &amp; Hội thảo</h2>
          </div>
        </div>
        <div class="tabs" data-tabs>
          <div class="tabs__list tabs__list--pill" role="tablist" aria-label="Sự kiện">
            <button role="tab" id="tab-upcoming" aria-controls="panel-upcoming" aria-selected="true" data-tab="upcoming">Sự kiện sắp diễn ra</button>
            <button role="tab" id="tab-past" aria-controls="panel-past" aria-selected="false" tabindex="-1" data-tab="past">Sự kiện đã tổ chức</button>
          </div>
          <div class="tabs__panel" role="tabpanel" id="panel-upcoming" aria-labelledby="tab-upcoming">
            <?php if ( $wwp_upcoming ) : ?>
            <ul class="events">
              <?php foreach ( $wwp_upcoming as $ev ) : ?>
              <li class="event">
                <div class="event__date"><b><?php echo esc_html( $ev['day'] ); ?></b><span>Th<?php echo esc_html( $ev['month'] ); ?></span></div>
                <div class="event__body">
                  <h3><?php echo esc_html( $ev['title'] ); ?></h3>
                  <p><?php if ( $ev['place'] ) : ?><svg class="ic ic--sm"><use href="#i-pin"/></svg><?php echo esc_html( $ev['place'] ); ?><?php endif; ?><?php if ( $ev['place'] && $ev['time'] ) : ?> · <?php endif; ?><?php if ( $ev['time'] ) : ?><svg class="ic ic--sm"><use href="#i-clock"/></svg><?php echo esc_html( $ev['time'] ); ?><?php endif; ?></p>
                </div>
                <a href="<?php echo esc_url( $ev['link'] ); ?>" class="btn btn--primary btn--sm"<?php echo $ev['external'] ? ' target="_blank" rel="noopener"' : ''; ?>>Đăng ký</a>
              </li>
              <?php endforeach; ?>
            </ul>
            <?php else : ?>
            <p class="insights-empty">Sự kiện mới đang được cập nhật. <a href="#lien-he">Để lại thông tin</a> để được mời khi có lịch hội thảo.</p>
            <?php endif; ?>
          </div>
          <div class="tabs__panel" role="tabpanel" id="panel-past" aria-labelledby="tab-past" hidden>
            <?php if ( $wwp_past ) : ?>
            <ul class="past-events">
              <?php foreach ( $wwp_past as $p ) : ?>
              <li class="past-event">
                <?php echo wwp_home_post_img( $p, array( 'loading' => 'lazy' ) ); // phpcs:ignore ?>
                <div>
                  <p class="post__date"><svg class="ic ic--sm"><use href="#i-clock"/></svg><?php echo esc_html( get_the_date( 'd/m/Y', $p ) ); ?></p>
                  <h3><a href="<?php echo esc_url( get_permalink( $p ) ); ?>"><?php echo esc_html( get_the_title( $p ) ); ?></a></h3>
                </div>
              </li>
              <?php endforeach; ?>
            </ul>
            <?php else : ?>
            <p class="insights-empty">Chuyên mục sự kiện đang được cập nhật bài viết.</p>
            <?php endif; ?>
          </div>
        </div>
      </div>
    </section>
