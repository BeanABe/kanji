// Bảng tính từ: [loại, tên nhóm, {từ: định nghĩa}]. Định nghĩa viết lại bằng tiếng Việt theo nghĩa trong JMdict.
// Từ N5 lấy cách đọc và nghĩa từ vocab.js; từ N4 thêm ở MORE. 背[せ] là chữ Hán kèm cách đọc.
export const MORE = [
  ['易しい', 'やさしい', 'dễ', 'i'], ['美しい', 'うつくしい', 'đẹp', 'i'], ['嬉しい', 'うれしい', 'vui mừng', 'i'], ['悲しい', 'かなしい', 'buồn', 'i'], ['寂しい', 'さびしい', 'cô đơn', 'i'],
  ['怖い', 'こわい', 'đáng sợ', 'i'], ['恥ずかしい', 'はずかしい', 'xấu hổ', 'i'], ['硬い', 'かたい', 'cứng', 'i'], ['柔らかい', 'やわらかい', 'mềm', 'i'], ['深い', 'ふかい', 'sâu', 'i'], ['浅い', 'あさい', 'nông', 'i'],
  ['苦い', 'にがい', 'đắng', 'i'], ['正しい', 'ただしい', 'đúng', 'i'], ['珍しい', 'めずらしい', 'hiếm, lạ', 'i'], ['厳しい', 'きびしい', 'nghiêm khắc', 'i'], ['細かい', 'こまかい', 'nhỏ, chi tiết', 'i'],
  ['すごい', 'すごい', 'giỏi, ghê', 'i'], ['ひどい', 'ひどい', 'tệ, quá đáng', 'i'], ['素晴らしい', 'すばらしい', 'tuyệt vời', 'i'],
  ['必要', 'ひつよう', 'cần thiết', 'na'], ['大事', 'だいじ', 'quan trọng, quý', 'na'], ['安全', 'あんぜん', 'an toàn', 'na'], ['危険', 'きけん', 'nguy hiểm', 'na'], ['特別', 'とくべつ', 'đặc biệt', 'na'],
  ['複雑', 'ふくざつ', 'phức tạp', 'na'], ['自由', 'じゆう', 'tự do', 'na'], ['丁寧', 'ていねい', 'lịch sự, kỹ', 'na'], ['真面目', 'まじめ', 'nghiêm túc', 'na'], ['熱心', 'ねっしん', 'nhiệt tình', 'na'],
  ['変', 'へん', 'lạ, kỳ cục', 'na'], ['楽', 'らく', 'thoải mái, dễ', 'na'], ['無理', 'むり', 'quá sức', 'na'], ['残念', 'ざんねん', 'đáng tiếc', 'na'], ['十分', 'じゅうぶん', 'đủ', 'na'],
  ['失礼', 'しつれい', 'bất lịch sự', 'na'], ['心配', 'しんぱい', 'lo lắng', 'na'], ['急', 'きゅう', 'gấp, đột ngột', 'na'],
];
export const ADJ = [
['i', 'Kích thước, hình dáng', {
  大きい: 'Có kích thước lớn. Cũng dùng cho tiếng to.', 小さい: 'Có kích thước nhỏ. Cũng dùng cho tiếng nhỏ.',
  高い: 'Giá tiền lớn, hoặc ở vị trí cao, có chiều cao lớn. Tả người cao thì nói 背[せ]が高[たか]い.', 低い: 'Ở vị trí thấp, mức độ thấp. Tả người thấp thì nói 背[せ]が低[ひく]い.',
  長い: 'Có chiều dài lớn, hoặc kéo dài nhiều thời gian.', 短い: 'Có chiều dài nhỏ, hoặc chỉ kéo dài ít thời gian.',
  太い: 'Vật tròn dài như sợi dây, cánh tay, nét bút có bề ngang lớn.', 細い: 'Vật tròn dài như sợi dây, ngón tay, nét bút có bề ngang nhỏ; người mảnh mai.',
  厚い: 'Vật phẳng như sách, áo, ván có bề dày lớn.', 薄い: 'Vật phẳng có bề dày nhỏ. Cũng dùng cho màu nhạt, vị nhạt.',
  広い: 'Có diện tích lớn, rộng rãi.', 狭い: 'Có diện tích nhỏ, chật chội.', 深い: 'Từ mặt xuống đáy xa, như sông, hồ.', 浅い: 'Từ mặt xuống đáy gần. Cũng dùng cho giấc ngủ không sâu.',
  丸い: 'Có hình tròn hoặc hình cầu.', 細かい: 'Rất nhỏ, vụn; hoặc tỉ mỉ, đi vào từng chi tiết.' }],
['i', 'Khoảng cách, tốc độ, số lượng', {
  近い: 'Khoảng cách ngắn, hoặc sắp tới về thời gian.', 遠い: 'Khoảng cách dài, ở xa.', 早い: 'Sớm hơn so với giờ giấc bình thường.', 速い: 'Tốc độ nhanh, như xe chạy, người chạy.',
  遅い: 'Tốc độ chậm, hoặc muộn giờ.', 多い: 'Số lượng lớn. Ít khi đứng ngay trước danh từ: nhiều người là 多[おお]くの人[ひと].', 少ない: 'Số lượng nhỏ, không đủ nhiều.' }],
['i', 'Thời tiết, nóng lạnh', {
  暑い: 'Trời nóng, không khí nóng.', 寒い: 'Trời lạnh, không khí lạnh.', 熱い: 'Đồ vật, nước, đồ ăn nóng khi chạm vào.', 冷たい: 'Đồ vật, nước, gió lạnh khi chạm vào. Cũng tả người lạnh lùng.',
  暖かい: 'Ấm vừa phải, dễ chịu.', 涼しい: 'Mát, dễ chịu, không nóng.', ぬるい: 'Nước, đồ uống âm ấm, không nóng cũng không lạnh.' }],
['i', 'Mùi vị', {
  おいしい: 'Đồ ăn, đồ uống có vị ngon.', まずい: 'Đồ ăn có vị dở. Cũng nói khi tình hình không ổn.', 甘い: 'Có vị ngọt như đường. Cũng nói người quá dễ dãi.', 辛い: 'Có vị cay. Ở một số vùng còn dùng cho vị mặn.', 苦い: 'Có vị đắng như thuốc, cà phê.' }],
['i', 'Màu sắc, ánh sáng', {
  白い: 'Có màu trắng.', 黒い: 'Có màu đen, hoặc sạm màu.', 赤い: 'Có màu đỏ.', 青い: 'Có màu xanh dương. Cũng dùng cho đèn giao thông xanh và sắc mặt xanh xao.', 黄色い: 'Có màu vàng.',
  明るい: 'Nhiều ánh sáng. Cũng tả người vui vẻ, lạc quan.', 暗い: 'Ít ánh sáng. Cũng tả người hay không khí u ám.' }],
['i', 'Tính chất của vật, việc', {
  新しい: 'Mới làm ra, mới mua hoặc mới có gần đây; đồ ăn thì là còn tươi.', 古い: 'Có từ lâu, đã cũ. Không dùng cho tuổi của người.', いい: 'Tốt, hay, hoặc ổn, được. Khi chia thì đổi sang よい.', 悪い: 'Không tốt, có hại hoặc sai.',
  安い: 'Giá tiền nhỏ, không đắt.', 難しい: 'Phức tạp, tốn công sức hoặc suy nghĩ mới hiểu được, làm được.', 易しい: 'Dễ hiểu, dễ làm. Đọc giống 優[やさ]しい (hiền) nhưng khác chữ.',
  重い: 'Có trọng lượng lớn. Cũng dùng cho bệnh nặng.', 軽い: 'Có trọng lượng nhỏ. Cũng dùng cho bệnh nhẹ.', 硬い: 'Khó bẻ, khó cắt, khó làm biến dạng.', 柔らかい: 'Dễ uốn, dễ cắn, chạm vào thấy êm.',
  汚い: 'Không sạch, bừa bộn; chữ viết xấu.', 危ない: 'Có thể gây hại, dễ gặp tai nạn.', 正しい: 'Không sai, hợp lẽ phải.', 珍しい: 'Ít gặp, ít có.', 面白い: 'Làm người ta thấy thú vị hoặc buồn cười.', つまらない: 'Không có gì thú vị, nhàm chán.' }],
['i', 'Con người, cảm xúc', {
  若い: 'Ít tuổi.', 強い: 'Có nhiều sức mạnh, hoặc mức độ mạnh như gió mạnh.', 弱い: 'Ít sức, dễ thua, dễ hỏng.', 優しい: 'Hiền, dịu dàng, biết nghĩ cho người khác.', 厳しい: 'Nghiêm khắc, không dễ dãi; hoặc khắc nghiệt như thời tiết.',
  可愛い: 'Dễ thương, đáng yêu.', 美しい: 'Đẹp, như phong cảnh, tiếng nói. Nghe trang trọng hơn きれい.', 忙しい: 'Có nhiều việc phải làm, không rảnh.', 楽しい: 'Vui, thích thú khi đang làm hoặc trải qua một việc.', 嬉しい: 'Vui mừng vì có chuyện tốt xảy ra với mình.',
  悲しい: 'Buồn, đau lòng.', 寂しい: 'Thấy trống trải, thiếu người bên cạnh.', 怖い: 'Làm người ta sợ, hoặc đang thấy sợ.', 恥ずかしい: 'Ngượng, xấu hổ.', 痛い: 'Thấy đau ở một chỗ trên cơ thể.', 眠い: 'Muốn ngủ.',
  欲しい: 'Muốn có một vật. Vật đó đi với が.', うるさい: 'Ồn ào, hoặc làm phiền vì nói quá nhiều.', すごい: 'Ở mức làm người ta ngạc nhiên, thường là khen giỏi, hay.', ひどい: 'Rất tệ, tàn nhẫn hoặc quá đáng.', 素晴らしい: 'Rất tốt, rất đẹp, đáng khen.' }],
['na', 'Con người', {
  元気: 'Khỏe mạnh, nhiều sức sống.', 親切: 'Tốt bụng, chu đáo, hay giúp đỡ người khác.', 上手: 'Làm việc gì đó giỏi. Không dùng để tự khen mình.', 下手: 'Làm việc gì đó chưa giỏi, vụng.',
  有名: 'Được nhiều người biết đến.', 真面目: 'Nghiêm túc, chăm chỉ, không đùa cợt.', 熱心: 'Dồn nhiều tâm sức vào một việc.', 丁寧: 'Lịch sự, lễ phép; hoặc làm việc cẩn thận, kỹ càng.', 立派: 'Đẹp đẽ, bề thế; hoặc đáng khen, đáng nể.', 失礼: 'Không đúng phép lịch sự.' }],
['na', 'Cảm xúc', {
  好き: 'Thích người, vật hoặc việc nào đó. Thứ mình thích đi với が.', 大好き: 'Rất thích, yêu thích.', 嫌い: 'Không thích, ghét. Từ này nghe khá mạnh.', 嫌: 'Thấy khó chịu, không muốn.', 心配: 'Lo lắng, không yên tâm.', 残念: 'Tiếc vì việc không được như mong muốn.' }],
['na', 'Nơi chốn, đồ vật', {
  静か: 'Ít tiếng ồn, yên ắng; cũng dùng khi mọi thứ êm đềm, không xáo động.', にぎやか: 'Đông vui, náo nhiệt.', きれい: 'Đẹp, ưa nhìn; hoặc sạch sẽ, gọn gàng.', 便利: 'Giúp làm việc dễ hơn, nhanh hơn, hoặc ở chỗ đi lại thuận tiện.', 不便: 'Không thuận tiện, dùng hay đi lại mất công.',
  丈夫: 'Chắc chắn, khó hỏng; người thì khỏe mạnh.', 安全: 'Không có nguy hiểm.', 危険: 'Nguy hiểm. Hay gặp trên biển báo; khi nói thường dùng 危[あぶ]ない.' }],
['na', 'Tình trạng, mức độ', {
  暇: 'Rảnh, không có việc phải làm.', 大変: 'Vất vả, khó khăn, nghiêm trọng.', 大丈夫: 'Ổn, không có vấn đề gì. Cũng dùng để từ chối nhẹ nhàng.', 簡単: 'Dễ, không phức tạp.', 複雑: 'Nhiều phần rắc rối, khó hiểu.', 大切: 'Quan trọng, đáng quý, cần giữ gìn.', 大事: 'Quan trọng, cần để tâm. Nghĩa gần với 大切[たいせつ].',
  必要: 'Không thể thiếu, phải có.', 特別: 'Khác với bình thường, riêng biệt.', 自由: 'Được làm theo ý mình, không bị bó buộc.', 楽: 'Nhẹ nhàng, không vất vả; thấy thoải mái.', 無理: 'Vượt quá sức, không làm nổi; hoặc gượng ép.', 十分: 'Đủ, không thiếu. Viết giống 十分[じゅっぷん] (mười phút).', 変: 'Khác thường, kỳ lạ.', 急: 'Xảy ra đột ngột, gấp; hoặc dốc đứng.' }],
];
