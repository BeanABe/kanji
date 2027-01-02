// Âm Hán Việt của các chữ có trong từ vựng N5 nhưng ngoài 103 chữ N5 của app. Chữ N5 lấy từ data.js, chữ trong tên tỉnh lấy từ places.js.
import { KANJI } from './data.js';
import { CHARS } from './places.js';

const MORE = `願nguyện 私tư 族tộc 兄huynh 姉tỷ 弟đệ 妹muội 留lưu 員viên 医y 者giả 明minh 昨tạc 朝triều 昼trú 晩vãn 夜dạ 去khứ 誕đản 曜diệu 病bệnh 院viện 銀ngân 郵bưu 便tiện 局cục 図đồ 館quán 公công 園viên 屋ốc 教giáo 室thất 町đinh 隣lân 自tự 転chuyển 飛phi 機cơ 鉄thiết 切thiết 符phù 旅lữ 荷hà 物vật 辞từ 雑tạp 誌chí 紙chỉ 鉛diên 筆bút 財tài 布bố 傘tản 計kế 眼nhãn 鏡kính 服phục 靴ngoa 帽mạo 机cơ 携huề 帯đới 写tả 真chân 鍵kiện 窓song 飯phạn 茶trà 牛ngưu 乳nhũ 酒tửu 肉nhục 菜thái 果quả 卵noãn 塩diêm 砂sa 糖đường 料liệu 弁biện 当đương 雪tuyết 風phong 犬khuyển 猫miêu 春xuân 夏hạ 冬đông 頭đầu 腹phúc 音âm 楽nhạc 映ánh 画họa 歌ca 英anh 仕sĩ 事sự 宿túc 題đề 帰quy 待đãi 持trì 座tọa 乗thừa 作tác 使sử 働động 遊du 泳vịnh 歩bộ 走tẩu 習tập 住trú 洗tẩy 撮toát 急cấp 呼hô 降giáng 終chung 曲khúc 送tống 寝tẩm 起khởi 開khai 閉bế 覚giác 忘vong 借tá 浴dục 着trước 始thủy 勉miễn 強cường 掃tảo 除trừ 濯trạc 散tán 運vận 動động 結kết 婚hôn 練luyện 低đê 悪ác 暑thử 寒hàn 熱nhiệt 冷lãnh 暖noãn 涼lương 甘cam 辛tân 難nan 優ưu 忙mang 面diện 短đoản 遠viễn 早tảo 速tốc 遅trì 黒hắc 赤xích 痛thống 欲dục 元nguyên 有hữu 利lợi 不bất 親thân 暇hạ 好hảo 嫌hiềm 簡giản 単đơn 変biến 丈trượng 夫phu 誰thùy 全toàn 然nhiên 番phiên 緒tự 号hiệu 枚mai 冊sách 杯bôi 個cá 匹thất 台đài 回hồi 階giai 夕tịch 再tái 歳tuế 色sắc 黄hoàng 緑lục 両lưỡng 奥áo 皆giai 徒đồ 巡tuần 警cảnh 官quan 授thụ 業nghiệp 問vấn 質chất 意ý 味vị 漢hán 字tự 平bình 仮giả 片phiến 文văn 章chương 棚bằng 絵hội 声thanh 所sở 玄huyền 庭đình 戸hộ 廊lang 段đoạn 呂lữ 蔵tàng 瓶bình 箱tương 皿mãnh 碗oản 箸trứ 菓quả 豚đồn 紅hồng 背bối 洋dương 喫khiết 堂đường 薬dược 交giao 差sai 点điểm 角giác 橋kiều 建kiến 村thôn 門môn 池trì 横hoành 向hướng 次thứ 封phong 筒đồng 包bao 体thể 顔nhan 歯xỉ 鼻tị 髪phát 邪tà 晴tình 曇đàm 趣thú 置trí 押áp 引dẫn 弾đàn 貸thải 返phản 消tiêu 無vô 渡độ 止chỉ 泊bạc 登đăng 並tịnh 咲tiếu 鳴minh 死tử 売mại 頼lại 困khốn 違vi 脱thoát 磨ma 吸hấp 伝truyền 払phất 直trực 答đáp 疲bì 勤cần 換hoán 捨xả 予dự 約ước 狭hiệp 暗ám 軽khinh 弱nhược 太thái 細tế 厚hậu 薄bạc 若nhược 丸hoàn 汚ô 可khả 危nguy 眠miên 同đồng 派phái 初sơ 勢thế 特đặc 構cấu 失thất 礼lễ 港cảng 在tại 市thị 役dịch 賃nhẫm 寮liêu 工công 場trường 給cấp 接tiếp 残tàn 束thúc 連liên 絡lạc 保bảo 険hiểm 証chứng 重trọng 広quảng 秋thu 海hải 鳥điểu 地địa 理lý 茎hành 王vương 紀kỷ 信tín 愛ái 知tri 急cấp 石thạch 家gia 京kinh 村thôn 田điền 森sâm 易dị 美mỹ 嬉hi 悲bi 寂tịch 怖bố 恥sỉ 硬ngạnh 柔nhu 深thâm 浅thiển 苦khổ 正chính 珍trân 厳nghiêm 素tố 必tất 要yếu 安an 別biệt 複phức 由do 丁đinh 寧ninh 目mục 心tâm 念niệm 配phối`;
const HV = new Map();
for (const c of Object.keys(CHARS)) HV.set(c, CHARS[c][0].toLowerCase());
for (const c of KANJI) HV.set(c.k, c.hv.split(/[,/]/)[0].trim().toLowerCase());
for (const p of MORE.split(' ')) if (!HV.has(p[0])) HV.set(p[0], p.slice(1));
HV.set('行', 'hành'); HV.set('長', 'trường'); HV.set('少', 'thiểu');

/** Âm Hán Việt ghép theo chữ: 電車 → điện xa. Từ không có chữ Hán, hoặc thiếu chữ, thì trả về ''. */
export function hanviet(w) {
  if (w === '素晴らしい') return ''; // chữ mượn âm, ghép Hán Việt thì vô nghĩa
  if (w === '十分') return 'thập phần';
  if (/^楽(し|$)/.test(w)) return 'lạc'; // 楽 là "lạc" khi nghĩa vui, "nhạc" trong 音楽
  const ks = [...w].filter((c) => /[一-龯]/.test(c));
  const out = ks.map((c) => HV.get(c));
  return ks.length && out.every(Boolean) ? out.join(' ') : '';
}
