/**
 * API NHẬN ĐĂNG KÝ VIỆT Y – dán toàn bộ nội dung này vào tệp Code.gs (xóa hết code cũ).
 * Giao diện không nằm ở đây nữa: không cần tệp Index.html trong Apps Script.
 * Bước đầu tiên: chọn hàm caiDat ở thanh trên cùng rồi bấm Run (Chạy).
 * Trang tính này có thông tin sức khỏe của khách: chỉ mời đúng người phụ trách, không bật chia sẻ công khai.
 */
var COT = ['Mã đăng ký', 'Thời gian', 'Họ tên', 'Năm sinh', 'Điện thoại', 'Tình trạng bệnh lý', 'Nơi sàng lọc',
  'Nguồn', 'Đồng ý lúc', 'Nội dung đồng ý', 'Trạng thái', 'Lịch hẹn', 'Người phụ trách', 'Ghi chú'];
var TRANG_THAI = ['Mới đăng ký', 'Đã gọi, chưa nghe máy', 'Đã hẹn khám', 'Đã khám', 'Đã vào học', 'Không tham gia'];
var NGUON = ['standee', 'brochure', 'slide', 'facebook', 'zalo', 'website', 'quay', 'phieu-giay', 'khac'];
var TINH_TRANG = ['Tiền tiểu đường', 'Tiểu đường type 1', 'Tiểu đường type 2', 'Chưa rõ'];
var NOI = ['Thủ Đức', 'Quận 8', 'Long Xuyên'];

/** Chạy một lần để tạo các trang tính. Chạy lại không làm mất dữ liệu. */
function caiDat() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  ss.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');

  var d = ss.getSheetByName('DangKy');
  if (d && d.getRange('F1').getValue() !== COT[5]) { d.setName('DangKy_cu_' + Date.now()); d = null; } // giữ lại bản cài trước
  if (!d) {
    d = ss.insertSheet('DangKy', 0);
    d.getRange(1, 1, 1, COT.length).setValues([COT]);
    dinhDang_(d, COT.length);
    d.getRange('E2:E').setNumberFormat('@');
    d.getRange('B2:B').setNumberFormat('dd/mm/yyyy hh:mm');
    d.getRange('I2:I').setNumberFormat('dd/mm/yyyy hh:mm');
    d.getRange('L2:L').setNumberFormat('dd/mm/yyyy hh:mm');
    d.getRange('K2:K').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(TRANG_THAI, true).build());
    [100, 140, 200, 85, 120, 250, 150, 100, 140, 160, 180, 140, 140, 240].forEach(function (w, i) { d.setColumnWidth(i + 1, w); });
  }

  var cuTH = ss.getSheetByName('TongHop');
  if (cuTH) ss.deleteSheet(cuTH);
  {
    var t = ss.insertSheet('TongHop', 1);
    // Ghi công thức ở kiểu Mỹ rồi chuyển về tiếng Việt để dấu ngăn cách luôn đúng
    ss.setSpreadsheetLocale('en_US');
    SpreadsheetApp.flush();
    var r = [['Tổng hợp đăng ký', 'Số người'], ['Tất cả', '=COUNTA(DangKy!A2:A)'], ['', ''], ['Theo trạng thái', '']];
    TRANG_THAI.forEach(function (x) { r.push([x, '=COUNTIF(DangKy!K2:K,"' + x + '")']); });
    r.push(['', ''], ['Theo nguồn', '']);
    NGUON.forEach(function (x) { r.push([x, '=COUNTIF(DangKy!H2:H,"' + x + '")']); });
    r.push(['', ''], ['Theo nơi sàng lọc', '']);
    NOI.forEach(function (x) { r.push([x, '=COUNTIF(DangKy!G2:G,"' + x + '")']); });
    r.push(['', ''], ['Theo tình trạng bệnh lý', '']);
    TINH_TRANG.forEach(function (x) { r.push([x, '=COUNTIF(DangKy!F2:F,"' + x + '")']); });
    t.getRange(1, 1, r.length, 2).setValues(r);
    dinhDang_(t, 2);
    r.forEach(function (x, i) { if (i && x[0].indexOf('Theo ') === 0) t.getRange(i + 1, 1, 1, 2).setFontWeight('bold').setBackground('#DCE8D6'); });
    t.setColumnWidth(1, 340);
    SpreadsheetApp.flush();
  }
  ss.setSpreadsheetLocale('vi_VN');
}

function dinhDang_(s, n) {
  s.getRange(1, 1, 1, n).setFontWeight('bold').setBackground('#1E3A2A').setFontColor('#FFFFFF').setWrap(true);
  s.setFrozenRows(1);
}

function so_() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Chưa chạy hàm caiDat');
  return SpreadsheetApp.openById(id);
}

/** Mở link /exec trên trình duyệt chỉ để kiểm tra dịch vụ đang chạy. Trang đăng ký nằm ở website riêng. */
function doGet() {
  return ketQua_({ ok: true, dichVu: 'Dang ky Viet Y', trangThai: 'dang chay' });
}

/** Nhận đăng ký do trang web gửi lên (fetch POST, nội dung JSON dạng text). */
function doPost(e) {
  var o;
  try { o = JSON.parse(e.postData.contents); }
  catch (err) { return ketQua_({ ok: false, loi: 'Dữ liệu gửi lên không đọc được.' }); }
  try { return ketQua_(dangKy(o)); }
  catch (err) { return ketQua_({ ok: false, loi: 'Hệ thống đang bận, xin thử lại hoặc gọi 0969 00 25 00.' }); }
}

function ketQua_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Nhận đăng ký từ trang, lọc trùng theo số điện thoại + năm sinh. */
function dangKy(o) {
  o = o || {};
  if (o.web) return { ok: true, ma: 'VY-0000' }; // máy gửi rác
  var ten = sach_(o.ten, 80), nam = Number(o.nam), sdt = String(o.sdt || '').replace(/\D/g, '');
  if (ten.length < 2 || !(nam >= 1900 && nam <= new Date().getFullYear()) || !/^0\d{9}$/.test(sdt) || !o.dongY ||
    TINH_TRANG.indexOf(o.tt) < 0 || NOI.indexOf(o.noi) < 0)
    return { ok: false, loi: 'Thông tin chưa đủ, xin kiểm tra lại.' };
  var nguon = NGUON.indexOf(o.nguon) < 0 ? 'khac' : o.nguon;

  var khoa = LockService.getScriptLock();
  if (!khoa.tryLock(20000)) return { ok: false, loi: 'Đang có nhiều người gửi cùng lúc, xin bấm gửi lại.' };
  try {
    var s = so_().getSheetByName('DangKy'), n = s.getLastRow() - 1;
    if (n > 0) {
      var cu = s.getRange(2, 1, n, COT.length).getValues();
      for (var i = 0; i < cu.length; i++) {
        if (('0' + String(cu[i][4]).replace(/\D/g, '')).slice(-10) === sdt && Number(cu[i][3]) === nam) {
          // Đăng ký lại với lựa chọn khác: ghi chú để nhân viên hỏi lại, không tự sửa dòng cũ
          if (cu[i][5] !== o.tt || cu[i][6] !== o.noi)
            s.getRange(i + 2, 14).setValue((cu[i][13] ? cu[i][13] + '; ' : '') + 'Gửi lại: ' + o.tt + ', ' + o.noi);
          return { ok: true, trung: true, ma: cu[i][0] };
        }
      }
    }
    var p = PropertiesService.getScriptProperties(), so = Number(p.getProperty('SO') || 0) + 1;
    var ma = 'VY-' + ('000' + so).slice(-4), luc = new Date();
    s.getRange(n + 2, 5).setNumberFormat('@');
    s.getRange(n + 2, 1, 1, COT.length).setValues([[ma, luc, ten, nam, sdt, o.tt, o.noi, nguon, luc,
      sach_(o.dongY, 600), TRANG_THAI[0], '', '', '']]);
    SpreadsheetApp.flush();
    p.setProperty('SO', String(so));
    return { ok: true, ma: ma };
  } finally { khoa.releaseLock(); }
}

/** Bỏ khoảng trắng thừa và chặn nội dung bị hiểu thành công thức. */
function sach_(x, dai) {
  x = String(x || '').replace(/\s+/g, ' ').trim().slice(0, dai);
  return /^[=+\-@]/.test(x) ? "'" + x : x;
}
