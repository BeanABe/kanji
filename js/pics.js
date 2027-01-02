// Tranh của từng tình huống trong phần Câu nói. Tranh vẽ bằng mã trong tools/art/ (npm run art).
const P = {
  cashier: 'Khách đưa thẻ tích điểm cho nhân viên thu ngân', restaurant: 'Khách giơ tay gọi nhân viên quán ăn', kodomoen: 'Bố đón con ở Kodomoen, cô giáo vẫy tay chào',
  station: 'Hỏi nhân viên nhà ga đường tàu số mấy', hospital: 'Người bệnh đeo khẩu trang đưa thẻ ở quầy tiếp nhận', lab: 'Nhờ thầy xem giúp bản thảo', find: 'Hỏi nhân viên siêu thị chỗ để sữa, sữa đã hết hàng',
  meeting: 'Báo cáo tiến độ trong buổi họp', phoneOff: 'Gọi điện xin nghỉ làm vì con ốm', kdSick: 'Cô giáo Kodomoen gọi báo con bị sốt', esSchool: 'Bố gọi báo trường tiểu học cho con nghỉ',
  newYear: 'Chúc mừng năm mới thầy trước cửa có kadomatsu', konbini: 'Nhân viên cửa hàng tiện lợi cầm hộp cơm đã hâm nóng', clothes: 'Chọn váy ở cửa hàng quần áo', drug: 'Dược sĩ đưa túi thuốc', office: 'Điền giấy tờ ở quầy ủy ban',
  pay: 'Chạm thẻ để trả tiền ở quầy thu ngân', bag: 'Nhân viên hỏi lấy túi, khách giơ túi riêng', self: 'Nhân viên chỉ cách dùng máy tự tính tiền', greet: 'Chào buổi sáng ở cửa tòa nhà',
  officePhone: 'Nghe điện thoại ở văn phòng, có khách đang đợi', chat: 'Cạn ly cùng đồng nghiệp ở quán', bring: 'Cô giáo đưa tờ dặn đồ cần mang theo', club: 'Con tập bóng với huấn luyện viên, bố cổ vũ',
  bill: 'Đưa phiếu ở quầy tính tiền nhà hàng', sos: 'Gọi 119 xin xe cấp cứu cho một cụ ông bị mệt', basic: 'Hai người cúi chào làm quen dưới cây hoa anh đào', again: 'Chưa hiểu, nhờ viết ra giấy và dùng app dịch',
  delivery: 'Nhận hàng giao tận nhà', way: 'Hỏi bà cụ đường ra ga', bus: 'Hỏi bác tài xe buýt có đi bệnh viện không', neighbor: 'Chào hỏi bác hàng xóm',
  airport: 'Đưa hộ chiếu ở quầy nhập cảnh', dorm: 'Quản lý ký túc xá trao chìa khóa phòng', trash: 'Hỏi hàng xóm cách phân loại rác', sim: 'Mua SIM ở cửa hàng điện thoại', bank: 'Mở tài khoản ở quầy ngân hàng', interview: 'Phỏng vấn xin việc', factory: 'Ngày đầu ở xưởng, được nhắc không chạm vào máy',
};
const USE = {
  'go-airport': 'airport', 'go-home': 'dorm', 'go-trash': 'trash', 'go-sim': 'sim', 'go-bank': 'bank', 'go-interview': 'interview', 'go-work': 'factory',
  'sm-point': 'cashier', 'sm-pay': 'pay', 'sm-bag': 'bag', 'sm-self': 'self', 'sm-find': 'find', 'sm-conbini': 'konbini', 'sm-clothes': 'clothes', 'wk-greet': 'greet', 'wk-ask': 'lab', 'wk-report': 'meeting', 'wk-off': 'phoneOff', 'wk-phone': 'officePhone', 'wk-chat': 'chat',
  'kd-drop': 'kodomoen', 'kd-bring': 'bring', 'es-club': 'club', 'kd-sick': 'kdSick', 'es-school': 'esSchool', 'rs-order': 'restaurant', 'rs-pay': 'bill', 'tr-train': 'station', 'tr-bus': 'bus', 'tr-way': 'way',
  'af-hospital': 'hospital', 'af-drug': 'drug', 'af-office': 'office', 'af-post': 'delivery', 'af-sos': 'sos', 'tk-basic': 'basic', 'tk-again': 'again', 'tk-neighbor': 'neighbor', 'tk-fest': 'newYear',
};
/** khóa tình huống: [tên hình, lời tả] */
export const PICS = Object.fromEntries(Object.entries(USE).map(([k, p]) => [k, [p, P[p]]]));
