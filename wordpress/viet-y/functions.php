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

/**
 * SEO cơ bản (không cần plugin): title, mô tả, Open Graph, dữ liệu có cấu trúc (JSON-LD).
 * Nội dung lấy từ KE_HOACH_SEO.md. Nếu sau này cài Rank Math hoặc Yoast SEO thì phần này tự tắt
 * để tránh trùng thẻ; khi đó nhập title/mô tả trong plugin.
 */
function vy_seo_plugin_active() {
	return defined( 'RANK_MATH_VERSION' ) || defined( 'WPSEO_VERSION' );
}

// slug trang => [title, mô tả]. Title ≤ 60 ký tự, mô tả ≤ 155 ký tự.
function vy_seo_data() {
	return array(
		'trang-chu'          => array( 'Việt Y – Tinh hoa y Việt, sống vui khỏe', 'Việt Y đồng hành cùng quý anh chị chăm sóc sức khỏe: khóa học 15 ngày ổn định đường huyết, 3 phòng chẩn trị tại TP.HCM, Thủ Đức và Long Xuyên.' ),
		'khoa-hoc'           => array( 'Khóa học sức khỏe Việt Y – Ổn định đường huyết 15 ngày', 'Khóa 15 ngày ổn định đường huyết: 4 buổi khám với bác sĩ, 11 bài học trực tuyến, bộ công cụ theo dõi. Đăng ký sàng lọc và tư vấn cùng Việt Y.' ),
		'gioi-thieu'         => array( 'Giới thiệu Việt Y – Phòng Chẩn trị Y học Cổ truyền', 'Câu chuyện, sứ mệnh và các phòng chẩn trị của Việt Y. Kết hợp y học cổ truyền Việt Nam với nghiên cứu y học hiện đại.' ),
		'lien-he'            => array( 'Liên hệ Việt Y – Địa chỉ, giờ làm việc, hotline', 'Địa chỉ 3 phòng chẩn trị Việt Y: Quận 8, Thủ Đức, Long Xuyên. Hotline 0969 00 25 00. Quận 8 làm việc Thứ 2–Thứ 7, 8:00–17:00.' ),
		'chinh-sach-bao-mat' => array( 'Chính sách bảo mật – Việt Y', 'Cách Việt Y thu thập, sử dụng và bảo vệ thông tin quý anh chị cung cấp khi đăng ký khóa học.' ),
	);
}

function vy_seo_current() {
	if ( ! is_page() ) {
		return null;
	}
	$data = vy_seo_data();
	$slug = get_post_field( 'post_name', get_queried_object_id() );
	return isset( $data[ $slug ] ) ? array_merge( array( $slug ), $data[ $slug ] ) : null;
}

// Title của tab trình duyệt / kết quả Google.
add_filter( 'pre_get_document_title', function ( $title ) {
	if ( vy_seo_plugin_active() ) {
		return $title;
	}
	$c = vy_seo_current();
	return $c ? $c[1] : $title;
} );

add_action( 'wp_head', function () {
	if ( vy_seo_plugin_active() ) {
		return;
	}
	$c = vy_seo_current();
	if ( ! $c ) {
		return;
	}
	list( $slug, $title, $desc ) = $c;
	$url   = get_permalink();
	$image = get_theme_file_uri( 'assets/logo-vietY.png' );
	echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
	echo '<meta property="og:type" content="website">' . "\n";
	echo '<meta property="og:locale" content="vi_VN">' . "\n";
	echo '<meta property="og:site_name" content="Việt Y">' . "\n";
	echo '<meta property="og:title" content="' . esc_attr( $title ) . '">' . "\n";
	echo '<meta property="og:description" content="' . esc_attr( $desc ) . '">' . "\n";
	echo '<meta property="og:url" content="' . esc_url( $url ) . '">' . "\n";
	echo '<meta property="og:image" content="' . esc_url( $image ) . '">' . "\n";
	// Chính sách bảo mật đang là BẢN NHÁP: chưa cho Google lập chỉ mục. Khi được duyệt, đổi thành true.
	$chinh_sach_da_duyet = false;
	if ( 'chinh-sach-bao-mat' === $slug && ! $chinh_sach_da_duyet ) {
		echo '<meta name="robots" content="noindex, follow">' . "\n";
	}
	// Dữ liệu có cấu trúc chỉ đặt ở trang chủ. Chỉ gồm thông tin đã xác nhận.
	if ( 'trang-chu' === $slug ) {
		$logo  = $image;
		$mon_t = array( 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday' );
		$graph = array(
			'@context' => 'https://schema.org',
			'@graph'   => array(
				array(
					'@type'     => 'Organization',
					'name'      => 'Việt Y',
					'url'       => home_url( '/' ),
					'logo'      => $logo,
					'telephone' => '+84969002500',
					'email'     => 'phongkhamviety61@gmail.com',
					'sameAs'    => array( 'https://www.facebook.com/DuocVietY', 'https://www.youtube.com/@duocvietyofficial', 'https://www.tiktok.com/@duocviety' ),
				),
				array(
					'@type'     => 'MedicalClinic',
					'name'      => 'Phòng Chẩn trị YHCT Việt Y (Quận 8)',
					'telephone' => '+84969002500',
					'address'   => array( '@type' => 'PostalAddress', 'streetAddress' => '61 Phạm Thị Tánh', 'addressLocality' => 'Chánh Hưng', 'addressRegion' => 'TP. Hồ Chí Minh', 'addressCountry' => 'VN' ),
					'openingHoursSpecification' => array( array( '@type' => 'OpeningHoursSpecification', 'dayOfWeek' => $mon_t, 'opens' => '08:00', 'closes' => '17:00' ) ),
				),
				array(
					'@type'     => 'MedicalClinic',
					'name'      => 'Globecare (Thủ Đức)',
					'telephone' => '+84767191919',
					'address'   => array( '@type' => 'PostalAddress', 'streetAddress' => 'Khu dân cư Khang Điền, Đường III/196 Khu Phố 43', 'addressLocality' => 'Phước Long', 'addressRegion' => 'TP. Hồ Chí Minh', 'addressCountry' => 'VN' ),
					'openingHoursSpecification' => array( array( '@type' => 'OpeningHoursSpecification', 'dayOfWeek' => array_merge( $mon_t, array( 'Sunday' ) ), 'opens' => '08:00', 'closes' => '21:30' ) ),
				),
				array(
					'@type'     => 'MedicalClinic',
					'name'      => 'VietYAG (Long Xuyên)',
					'telephone' => '+84888011466',
					'address'   => array( '@type' => 'PostalAddress', 'streetAddress' => '109 Ung Văn Khiêm', 'addressLocality' => 'Long Xuyên', 'addressRegion' => 'An Giang', 'addressCountry' => 'VN' ),
				),
			),
		);
		echo '<script type="application/ld+json">' . wp_json_encode( $graph, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) . '</script>' . "\n";
	}
}, 5 );
