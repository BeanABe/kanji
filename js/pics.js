// Tranh của từng tình huống trong phần Câu nói. Tranh vẽ bằng mã trong tools/art/ (npm run art).
const P = {
  cashier: 'Khách đưa thẻ tích điểm cho nhân viên thu ngân', restaurant: 'Khách giơ tay gọi nhân viên quán ăn', kodomoen: 'Bố đón con ở Kodomoen, cô giáo vẫy tay chào',
  station: 'Hỏi nhân viên nhà ga đường tàu số mấy', hospital: 'Người bệnh đeo khẩu trang đưa thẻ ở quầy tiếp nhận', lab: 'Nhờ thầy xem giúp bản thảo', find: 'Hỏi nhân viên siêu thị chỗ để sữa, sữa đã hết hàng',
  meeting: 'Báo cáo tiến độ trong buổi họp', phoneOff: 'Gọi điện xin nghỉ làm vì con ốm', kdSick: 'Cô giáo Kodomoen gọi báo con bị sốt', esSchool: 'Bố gọi báo trường tiểu học cho con nghỉ',
  newYear: 'Chúc mừng năm mới thầy trước cửa có kadomatsu', konbini: 'Nhân viên cửa hàng tiện lợi cầm hộp cơm đã hâm nóng', clothes: 'Chọn váy ở cửa hàng quần áo', drug: 'Dược sĩ đưa túi thuốc', office: 'Điền giấy tờ ở quầy ủy ban',
  delivery: 'Nhận hàng giao tận nhà', way: 'Hỏi bà cụ đường ra ga', bus: 'Hỏi bác tài xe buýt có đi bệnh viện không', neighbor: 'Chào hỏi bác hàng xóm',
};
const USE = {
  'sm-point': 'cashier', 'sm-pay': 'cashier', 'sm-bag': 'cashier', 'sm-find': 'find', 'sm-conbini': 'konbini', 'sm-clothes': 'clothes', 'wk-ask': 'lab', 'wk-report': 'meeting', 'wk-off': 'phoneOff',
  'kd-drop': 'kodomoen', 'kd-sick': 'kdSick', 'es-school': 'esSchool', 'rs-order': 'restaurant', 'rs-pay': 'restaurant', 'tr-train': 'station', 'tr-bus': 'bus', 'tr-way': 'way',
  'af-hospital': 'hospital', 'af-drug': 'drug', 'af-office': 'office', 'af-post': 'delivery', 'tk-neighbor': 'neighbor', 'tk-fest': 'newYear',
};
/** khóa tình huống: [tên hình, lời tả] */
export const PICS = Object.fromEntries(Object.entries(USE).map(([k, p]) => [k, [p, P[p]]]));
