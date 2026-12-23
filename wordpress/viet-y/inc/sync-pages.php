<?php
/**
 * Cập nhật nội dung 5 trang từ inc/pages/*.html (GHI ĐÈ nội dung trang trong WordPress).
 * Chạy:  studio wp eval-file wp-content/themes/viet-y/inc/sync-pages.php
 * Chỉ dùng khi muốn đưa nội dung file vào trang; trang bạn đã sửa tay trong WP admin sẽ bị ghi đè.
 */
foreach ( array( 'trang-chu', 'khoa-hoc', 'gioi-thieu', 'lien-he', 'chinh-sach-bao-mat' ) as $slug ) {
	$p    = get_page_by_path( $slug );
	$file = get_theme_file_path( 'inc/pages/' . $slug . '.html' );
	if ( $p && file_exists( $file ) ) {
		wp_update_post( array( 'ID' => $p->ID, 'post_content' => wp_slash( file_get_contents( $file ) ) ) );
		echo "Đã cập nhật: $slug\n";
	}
}
