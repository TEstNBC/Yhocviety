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
  taoBaoCao_(ss);
  ss.setSpreadsheetLocale('vi_VN');
  onOpen();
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
      sach_(o.dongY, 600), TRANG_THAI[0], '', '', sach_(o.ghi, 200)]]);
    SpreadsheetApp.flush();
    p.setProperty('SO', String(so));
    return { ok: true, ma: ma };
  } finally { khoa.releaseLock(); }
}

/* ===================== NHÂN VIÊN NHẬP LIỆU (phiếu giấy, đăng ký trực tiếp) =====================
 * Chỉ mở được từ bên trong Google Sheet, nên chỉ người đã được mời vào Sheet mới nhập được.
 * Không có mật khẩu nào nằm trong code hay trong repo.
 * Dữ liệu đi qua cùng hàm dangKy nên cũng được lọc trùng và đánh mã VY-xxxx như khách tự đăng ký. */

function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu('Việt Y')
      .addItem('Nhập đăng ký (phiếu giấy / trực tiếp)', 'moFormNhap')
      .addToUi();
  } catch (e) { /* chạy ngoài Sheet thì bỏ qua */ }
}

function moFormNhap() {
  var opt = function (a) { return a.map(function (x) { return '<option>' + x + '</option>'; }).join(''); };
  var html =
    '<style>body{font:15px Arial,sans-serif;margin:14px}label{display:block;margin-top:10px;font-weight:bold}' +
    'input,select{width:100%;padding:8px;font-size:15px;box-sizing:border-box}button{margin-top:16px;padding:10px 16px;font-size:16px}' +
    '#kq{margin-top:12px;font-weight:bold}.er{color:#A32A1C}.ok{color:#0B4F38}</style>' +
    '<label>Họ và tên</label><input id="ten" maxlength="80">' +
    '<label>Năm sinh</label><input id="nam" maxlength="4" inputmode="numeric">' +
    '<label>Số điện thoại</label><input id="sdt" maxlength="16">' +
    '<label>Tình trạng bệnh lý</label><select id="tt"><option value="">Chọn</option>' + opt(TINH_TRANG) + '</select>' +
    '<label>Nơi sàng lọc</label><select id="noi"><option value="">Chọn</option>' + opt(NOI) + '</select>' +
    '<label>Khách đăng ký bằng cách nào</label><select id="ng"><option value="phieu-giay">Phiếu giấy</option><option value="quay">Đăng ký trực tiếp</option></select>' +
    '<label><input type="checkbox" id="dy" style="width:auto"> Khách đã đồng ý cung cấp thông tin (có chữ ký trên phiếu hoặc đồng ý trực tiếp)</label>' +
    '<button id="b" onclick="g()">Lưu đăng ký</button><div id="kq"></div>' +
    '<script>function $(i){return document.getElementById(i)}' +
    'function g(){var o={ten:$("ten").value,nam:$("nam").value,sdt:$("sdt").value,tt:$("tt").value,noi:$("noi").value,nguon:$("ng").value,dongY:$("dy").checked};' +
    '$("b").disabled=true;$("kq").className="";$("kq").textContent="Đang lưu…";' +
    'google.script.run.withSuccessHandler(function(r){$("b").disabled=false;$("kq").className=r.ok?"ok":"er";' +
    '$("kq").textContent=r.ok?(r.trung?"Khách này đã đăng ký trước đó. Mã: ":"Đã lưu. Mã: ")+r.ma:r.loi;' +
    'if(r.ok&&!r.trung){["ten","nam","sdt"].forEach(function(i){$(i).value=""});$("tt").value="";$("dy").checked=false;$("ten").focus()}})' +
    '.withFailureHandler(function(e){$("b").disabled=false;$("kq").className="er";$("kq").textContent="Lỗi: "+e.message}).nhapNhanVien(o)}</script>';
  SpreadsheetApp.getUi().showSidebar(HtmlService.createHtmlOutput(html).setTitle('Nhập đăng ký Việt Y'));
}

/** Được gọi từ form nhập liệu trong Sheet. Chuẩn hóa dữ liệu giống form web rồi dùng chung dangKy. */
function nhapNhanVien(o) {
  o = o || {};
  var sdt = String(o.sdt || '').replace(/\D/g, '');
  if (sdt.indexOf('84') === 0 && sdt.length === 11) sdt = '0' + sdt.slice(2);
  var ai = '';
  try { ai = Session.getActiveUser().getEmail(); } catch (e) {}
  return dangKy({
    ten: o.ten, nam: o.nam, sdt: sdt, tt: o.tt, noi: o.noi,
    nguon: o.nguon === 'quay' ? 'quay' : 'phieu-giay',
    dongY: o.dongY ? 'Nhân viên xác nhận khách đã đồng ý khi nhập từ ' + (o.nguon === 'quay' ? 'đăng ký trực tiếp' : 'phiếu giấy') : '',
    ghi: 'Nhập bởi nhân viên' + (ai ? ': ' + ai : '')
  });
}

/* ===================== LỊCH KHÁM + BÁO CÁO TUYỂN SINH (tự cập nhật bằng công thức) ===================== */

function taoBaoCao_(ss) {
  ['LichKham', 'BaoCao'].forEach(function (n) { var x = ss.getSheetByName(n); if (x) ss.deleteSheet(x); });

  // Lịch khám: mọi khách đã có ngày hẹn, xếp theo ngày. Nhập ngày giờ hẹn ở cột "Lịch hẹn" của tab DangKy.
  var l = ss.insertSheet('LichKham', 2);
  l.getRange('A1').setFormula('=IFERROR(QUERY(DangKy!A1:N,"select A,C,E,F,G,L,K,M,N where L is not null order by L",1),"Chưa có lịch hẹn nào")');
  l.setFrozenRows(1);
  [100, 200, 120, 180, 120, 150, 150, 140, 240].forEach(function (w, i) { l.setColumnWidth(i + 1, w); });
  l.getRange('F2:F').setNumberFormat('dd/mm/yyyy hh:mm');
  l.getRange('A1:I1').setFontWeight('bold').setBackground('#1E3A2A').setFontColor('#FFFFFF');

  // Báo cáo tuyển sinh: phễu, đăng ký theo ngày, theo nơi + nguồn.
  var b = ss.insertSheet('BaoCao', 3);
  b.getRange('A1:B1').setValues([['Phễu tuyển sinh', 'Số người']]);
  var f = [['Tổng đăng ký', '=COUNTA(DangKy!A2:A)'],
    ['Đã hẹn khám trở đi', '=COUNTIF(DangKy!K2:K,"Đã hẹn khám")+COUNTIF(DangKy!K2:K,"Đã khám")+COUNTIF(DangKy!K2:K,"Đã vào học")'],
    ['Đã khám trở đi', '=COUNTIF(DangKy!K2:K,"Đã khám")+COUNTIF(DangKy!K2:K,"Đã vào học")'],
    ['Đã vào học', '=COUNTIF(DangKy!K2:K,"Đã vào học")']];
  b.getRange(2, 1, f.length, 1).setValues(f.map(function (x) { return [x[0]]; }));
  f.forEach(function (x, i) { b.getRange(i + 2, 2).setFormula(x[1]); });
  b.getRange('C1').setValue('Tỉ lệ so với tổng');
  for (var i = 2; i <= 5; i++) b.getRange(i, 3).setFormula('=IFERROR(B' + i + '/$B$2,0)').setNumberFormat('0%');

  b.getRange('A7:B7').setValues([['Đăng ký 14 ngày gần nhất', 'Số người']]);
  for (var d = 0; d < 14; d++) {
    var r = 8 + d;
    b.getRange(r, 1).setFormula('=TODAY()-' + (13 - d)).setNumberFormat('dd/mm/yyyy');
    b.getRange(r, 2).setFormula('=COUNTIFS(DangKy!B2:B,">="&A' + r + ',DangKy!B2:B,"<"&A' + r + '+1)');
  }

  b.getRange('A23:C23').setValues([['Theo nơi sàng lọc', 'Đăng ký', 'Đã khám trở đi']]);
  NOI.forEach(function (n, k) {
    var r = 24 + k;
    b.getRange(r, 1).setValue(n);
    b.getRange(r, 2).setFormula('=COUNTIF(DangKy!G2:G,A' + r + ')');
    b.getRange(r, 3).setFormula('=COUNTIFS(DangKy!G2:G,A' + r + ',DangKy!K2:K,"Đã khám")+COUNTIFS(DangKy!G2:G,A' + r + ',DangKy!K2:K,"Đã vào học")');
  });
  b.getRange('A28:C28').setValues([['Theo nguồn', 'Đăng ký', 'Đã vào học']]);
  NGUON.forEach(function (n, k) {
    var r = 29 + k;
    b.getRange(r, 1).setValue(n);
    b.getRange(r, 2).setFormula('=COUNTIF(DangKy!H2:H,A' + r + ')');
    b.getRange(r, 3).setFormula('=COUNTIFS(DangKy!H2:H,A' + r + ',DangKy!K2:K,"Đã vào học")');
  });
  ['A1:C1', 'A7:B7', 'A23:C23', 'A28:C28'].forEach(function (a) {
    b.getRange(a).setFontWeight('bold').setBackground('#1E3A2A').setFontColor('#FFFFFF');
  });
  b.setColumnWidth(1, 240); b.setColumnWidth(2, 110); b.setColumnWidth(3, 150);
}

/** Bỏ khoảng trắng thừa và chặn nội dung bị hiểu thành công thức. */
function sach_(x, dai) {
  x = String(x || '').replace(/\s+/g, ' ').trim().slice(0, dai);
  return /^[=+\-@]/.test(x) ? "'" + x : x;
}
