# Hướng dẫn đưa landing page "Khóa 15 ngày ổn định đường huyết" lên mạng

Mô hình: **giao diện** nằm trên GitHub Pages (miễn phí), địa chỉ `https://daithaoduong.yhocviety.com`.
**Dữ liệu đăng ký** gửi về **Google Sheet** của mail chung qua Google Apps Script.
Làm theo đúng thứ tự 3 phần. Phần A và B xong rồi mới sang C.

## Giả định đã dùng
- Tên subdomain mặc định: `daithaoduong` (đổi được, xem mục "Đổi tên subdomain").
- Tên miền `yhocviety.com` quản lý tại Squarespace Domains. Không đụng vào A record, MX, TXT (mail Google Workspace).
- Mail chung = tài khoản Google sở hữu Sheet. Dữ liệu có thông tin bệnh lý: chỉ chia sẻ cho người phụ trách.

---
## A. Tạo Google Sheet và nơi nhận dữ liệu (đăng nhập bằng MAIL CHUNG)

1. Vào https://sheets.google.com, bấm **Trống (Blank)** để tạo bảng tính mới. Đặt tên: `Dang ky Viet Y`.
2. Trên menu bấm **Tiện ích mở rộng (Extensions) → Apps Script**.
3. Ở cột bên trái, bấm vào tệp `Code.gs`. Xóa hết code đang có.
4. Mở file `apps-script/Code.gs` trong repo này, chép toàn bộ, dán vào `Code.gs`. Bấm biểu tượng đĩa **Lưu (Save project)**.
5. Ở thanh trên cùng, ô chọn hàm: chọn **`caiDat`**, bấm **Chạy (Run)**.
   - Lần đầu Google hỏi quyền: bấm **Xem lại quyền (Review permissions)** → chọn mail chung → **Nâng cao (Advanced)** → **Đi tới ... (không an toàn)** → **Cho phép (Allow)**. Đây là script của chính bạn nên bình thường.
   - Xong, quay lại Sheet sẽ thấy 2 tab `DangKy` và `TongHop`.
6. Bấm **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)**.
   - Bấm biểu tượng bánh răng cạnh "Chọn loại" → chọn **Ứng dụng web (Web app)**.
   - **Thực thi với tư cách (Execute as):** `Tôi (Me)`.
   - **Người có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)`.
   - Bấm **Triển khai (Deploy)**.
7. Copy **URL ứng dụng web** (dạng `https://script.google.com/macros/s/.../exec`). Giữ lại để dán ở bước B1.
8. Kiểm tra: dán URL đó vào trình duyệt, thấy `{"ok":true,"dichVu":"Dang ky Viet Y",...}` là đúng.

> Sau này sửa Code.gs: phải **Triển khai → Quản lý bản triển khai → biểu tượng bút → Phiên bản: Mới → Triển khai**. Nếu không, web vẫn chạy code cũ. URL giữ nguyên.

## B. Gắn link vào giao diện

1. Mở `index.html`, tìm dòng `const API_URL="";` và dán URL ở bước A7 vào giữa 2 dấu ngoặc kép:
   `const API_URL="https://script.google.com/macros/s/.../exec";`
2. Lưu và đưa lên GitHub (nhờ Claude làm, hoặc tải file lên repo bằng nút **Add file → Upload files**).

## C. Đưa lên tên miền

### C1. Bật GitHub Pages
1. Vào https://github.com/TEstNBC/Yhocviety → **Settings → Pages**.
2. **Source:** `Deploy from a branch`. **Branch:** chọn nhánh có chứa `index.html` (hiện là `claude/project-thread-881zof`, sau khi gộp thì chọn `main`), thư mục `/ (root)`. Bấm **Save**.
3. Ô **Custom domain** sẽ tự điền `daithaoduong.yhocviety.com` (nhờ file `CNAME`). Nếu trống, tự gõ vào và Save.

### C2. Thêm 1 bản ghi CNAME ở Squarespace
1. Đăng nhập Squarespace → **Domains** → bấm `yhocviety.com` → **DNS → DNS Settings**.
2. Kéo xuống phần **Custom records** → **Add record**:
   - **Host:** `daithaoduong`
   - **Type:** `CNAME`
   - **Data / Points to:** `testnbc.github.io`
3. Bấm **Save**. **Không sửa/xóa** các dòng A, MX, TXT đang có.
4. Chờ 10–60 phút (có thể tới vài giờ). Quay lại GitHub **Settings → Pages**: khi báo "DNS check successful" thì tick **Enforce HTTPS**.

### C3. Kiểm tra
1. Mở `https://daithaoduong.yhocviety.com` bằng điện thoại, điền thử 1 đăng ký.
2. Vào Google Sheet tab `DangKy`: phải có 1 dòng mới, cột Nguồn = `website`. Sau đó xóa dòng thử.
3. Mở `https://daithaoduong.yhocviety.com/?src=standee`, đăng ký thử: cột Nguồn phải là `standee`.

## D. Tạo QR cho standee
- Link QR: `https://daithaoduong.yhocviety.com/?src=standee`
- Các kênh khác: `?src=brochure`, `?src=slide`, `?src=facebook`, `?src=zalo`, `?src=quay`, `?src=phieu-giay`.
- Tạo QR ở một trang tạo QR miễn phí, tải bản **SVG hoặc PNG lớn (từ 1000 px)** để in. Quét thử bằng 2 điện thoại khác hãng trước khi in.

## Đổi tên subdomain
Sửa nội dung file `CNAME` (1 dòng) và cột **Host** ở bước C2 cho khớp, ví dụ `khoa15ngay`.

## Lỗi hay gặp
| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Gửi xong báo "Đây là bản xem thử" | `API_URL` còn trống | Làm bước B1 |
| "Chưa gửi được" | Apps Script chưa Deploy "Anyone", hoặc sửa code mà chưa tạo phiên bản mới | Xem bước A6 và ghi chú dưới A8 |
| Trang báo "Chưa chạy hàm caiDat" | Bỏ qua bước A5 | Chạy `caiDat` |
| GitHub báo DNS chưa đúng | CNAME sai hoặc chưa kịp cập nhật | Kiểm tra Host/Data ở C2, chờ thêm |
| Mất mail sau khi sửa DNS | Lỡ sửa MX/TXT | Khôi phục đúng các bản ghi MX/TXT cũ của Google Workspace |

## Bảo mật dữ liệu
- Sheet chứa tình trạng bệnh lý: chỉ **Chia sẻ** cho đúng người phụ trách, **không** bật "Bất kỳ ai có link".
- Mã nguồn trong repo public không chứa dữ liệu khách. URL Apps Script chỉ cho phép *ghi* đăng ký, không đọc được dữ liệu.
