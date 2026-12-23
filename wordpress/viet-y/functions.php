<?php
/**
 * Theme Việt Y – chức năng cơ bản.
 * - Nạp style.css
 * - Khi BẬT theme lần đầu: tự tạo các trang mẫu và đặt "Trang chủ" làm trang đầu.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Nạp CSS của theme (kèm số phiên bản để trình duyệt tải lại khi sửa file).
add_action( 'wp_enqueue_scripts', function () {
	// Font Be Vietnam Pro giống landing khoa15ngay.
	wp_enqueue_style( 'viet-y-font', 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;800&display=swap', array(), null );
	wp_enqueue_style( 'viet-y', get_stylesheet_uri(), array( 'viet-y-font' ), wp_get_theme()->get( 'Version' ) );
} );

/**
 * Tạo trang mẫu. Chỉ tạo trang CHƯA tồn tại (theo slug) nên chạy lại không bị trùng
 * và không ghi đè nội dung bạn đã sửa.
 */
function vy_tao_trang_mau() {
	// slug => tiêu đề. Nội dung lấy từ inc/pages/<slug>.html
	$trang = array(
		'trang-chu'          => 'Trang chủ',
		'khoa-hoc'           => 'Khóa học',
		'gioi-thieu'         => 'Giới thiệu',
		'lien-he'            => 'Liên hệ',
		'chinh-sach-bao-mat' => 'Chính sách bảo mật',
	);
	$ids = array();
	foreach ( $trang as $slug => $tieu_de ) {
		$cu = get_page_by_path( $slug );
		if ( $cu ) {
			$ids[ $slug ] = $cu->ID;
			continue;
		}
		$file = get_theme_file_path( 'inc/pages/' . $slug . '.html' );
		if ( ! file_exists( $file ) ) {
			continue;
		}
		$id = wp_insert_post( array(
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_title'   => $tieu_de,
			'post_name'    => $slug,
			'post_content' => wp_slash( file_get_contents( $file ) ),
		) );
		if ( ! is_wp_error( $id ) ) {
			$ids[ $slug ] = $id;
		}
	}
	// Đặt Trang chủ làm trang đầu của website.
	if ( ! empty( $ids['trang-chu'] ) ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $ids['trang-chu'] );
	}
	// Đường dẫn đẹp: /khoa-hoc/ thay vì ?page_id=
	update_option( 'permalink_structure', '/%postname%/' );
	flush_rewrite_rules();
}
add_action( 'after_switch_theme', 'vy_tao_trang_mau' );
