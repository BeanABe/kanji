# KanjiBud

App học tiếng Nhật N5 cho người Việt: bảng chữ, kanji, từ mới, ngữ pháp, câu nói, luyện nghe và thi thử. Chú mèo lữ hành dẫn bạn đi qua 47 tỉnh.

Dành cho những người mới bắt đầu. Bản 1.1. JLPT không công bố danh sách chữ và từ chính thức từ năm 2010; bộ chữ ở đây trùng với danh sách cấp 4 của đề cũ.

## App làm gì

Mỗi ngày mở app, trang **Hôm nay** chỉ có một nút lớn: học tiếp. Bấm vào là tới đúng việc cần làm.

- **Khóa 47 chặng theo 47 tỉnh**, từ Hokkaido xuống Okinawa. 12 chặng đầu học hiragana, katakana; từ chặng 13 học kanji. Chặng nào cũng có từ mới, tình huống, luyện tai; xen kẽ là ngữ pháp, nghe kiểu đề thi, đọc hiểu. Học xong một chặng thì được đóng dấu và đọc một chuyện về tỉnh đó: món ăn, nghề thủ công, một câu tiếng Nhật N5.
- **Bảng chữ:** 18 bài, có mẹo nhớ, tập viết từng nét, luyện tai, ôn theo lịch.
- **Viết kanji:** đủ 103 chữ N5, bốn bước xem, tô, viết, nhớ. Chấm theo tiêu chí người khác đọc ra chữ: viết to, nhỏ, lệch trong ô đều được nhận. Nguyên tắc theo 常用漢字表の字体・字形に関する指針 (Cục Văn hóa Nhật, 2016).
- **Từ mới:** 778 từ theo 39 chủ đề, có âm Hán Việt, hình minh họa cho từ cụ thể, câu ví dụ, thẻ hai chiều, lịch ôn ngắt quãng.
- **Ngữ pháp:** 41 bài ngắn viết bằng công thức: A tính từ, N danh từ, V động từ; gạch đỏ là bỏ đi, nền vàng là thêm vào, nền xanh là nói lịch sự. Có bảng chia cho từng từ, kana trên chữ Hán, câu ví dụ, luyện tập.
- **Bảng tính từ:** 80 tính từ đuôi い và 39 đuôi な ở trình độ N5, N4, xếp theo nhóm nghĩa. Chạm vào là thấy định nghĩa, Hán Việt, các thể lịch sự và thân mật; có bài luyện chia. Mở từ trang Ngữ pháp hoặc Tra cứu.
- **Câu nói:** 39 tình huống có tranh, từ sân bay, nhận phòng ký túc xá, đổ rác, mua SIM, mở tài khoản, phỏng vấn, ngày đầu đi làm, tới siêu thị, bệnh viện, trường của con.
- **Tập nói:** nghe câu mẫu, nói theo, ghi âm rồi so đường lên xuống giọng với mẫu. Đoạn ghi chỉ nằm trong máy.
- **Luyện thi:** hai đề thử 67 câu theo cấu trúc trên [jlpt.jp](https://www.jlpt.jp/guideline/pdf/n5.pdf), 38 câu luyện nghe, 10 bài đọc. Điểm là ước tính: đề thật quy đổi điểm theo độ khó.
- **Tra cứu và Sổ từ:** tìm bằng romaji, kana, kanji, Hán Việt, nghĩa có dấu hay không dấu; lưu từ, xem nét của hơn 6.600 kanji.
- **Giọng đọc đi kèm app:** hơn 3.000 đoạn, không dùng giọng máy của điện thoại. 647 từ do người Nhật đọc, còn lại là giọng tổng hợp đã nắn cao độ.
- **Tiến độ** lưu trong máy, trong Claude thì lưu thêm vào tài khoản và gộp giữa các máy. Có tệp sao lưu. Chạy được khi mất mạng; giọng đọc nghe tới đâu lưu tới đó.

## Giao diện

Nền giấy ấm, một màu nút chính. Mỗi phần có một màu nhấn nhẹ, đặt ở đầu `css/app.css`; `body[data-line]` quyết định đang ở phần nào. Xanh lá và đỏ chỉ để báo đúng, sai; đỏ kèm gạch trên là âm đọc cao trong từ.

## Chạy trên máy tính

```sh
npm start        # rồi mở http://localhost:8000
```

Không cần cài thư viện hay bước build nào, chỉ cần Python 3 để chạy máy chủ tĩnh.

## Cài lên điện thoại

Đưa app lên một địa chỉ https (ví dụ GitHub Pages: Settings → Pages → Deploy from a branch → `main`, thư mục gốc). Với tài khoản GitHub miễn phí, Pages cần repo ở chế độ public.

Mở địa chỉ đó trên điện thoại rồi:

- **iPhone (Safari):** Chia sẻ → Thêm vào Màn hình chính.
- **Android (Chrome):** menu ⋮ → Thêm vào màn hình chính.

## Thêm chữ

1. Thêm một dòng vào `tools/kanji_n5.json` (`g` là nhóm chủ đề, `kun` để trống nếu chữ không có âm kun thông dụng). Mỗi từ ví dụ gồm: từ, cách đọc, nghĩa, âm Hán Việt (để trống nếu không cần), và chữ đang học được đọc theo âm nào (`on`, `kun`, hoặc `riêng` khi phải học cả từ, như 大人).
2. Chạy `npm run data`. Nét viết được tự tải từ KanjiVG.
3. Chạy `npm test`.

Tiến độ lưu theo từng chữ, nên thêm hoặc đổi thứ tự chữ không làm mất tiến độ cũ.

## Cấu trúc

| File | Việc |
|---|---|
| `js/grader.js` | Chấm nét |
| `js/srs.js` | Lịch ôn |
| `js/tracks.js` | Màn hình Từ mới và Ngữ pháp |
| `js/pics.js`, `img/s/` | Tranh minh họa cho cả 39 tình huống; vẽ bằng mã trong `tools/art/`, tạo lại bằng `npm run art`. Tay người dựng theo xương: bắp tay, cẳng tay, bàn tay theo tỷ lệ 5 : 4 : 3 ([Clip Studio](https://www.clipstudio.net/oekaki/archives/164836)), `tests/art.test.js` báo lỗi nếu tay bị kéo dài. Bàn tay là một hình tròn, không vẽ ngón, đè lên mép hay quai đồ vật |
| `img/logo/`, `js/logo.js` | Logo tách thành từng chữ, tạo bằng `tools/build_logo.py` từ hình của chủ app |
| `img/cat/`, `icons/` | Mèo lữ hành: dáng đứng, dáng vẫy, mảnh rời để đi bộ, biểu tượng app; tạo bằng `tools/build_cat.py` từ hình của chủ app |
| `js/music.js` | Nhạc nền: giai điệu viết riêng cho app trên âm giai ヨナ抜き長音階, máy tự tạo tiếng gảy dây (Karplus-Strong), không dùng file nhạc nào |
| `img/road/` | Cảnh đường đi ở trang mở đầu và màn hình chờ, vẽ bằng `tools/build_road.mjs` |
| `js/talk.js` | Màn hình Câu nói |
| `js/place.js`, `js/places.js`, `js/mapdata.js` | Mục Tỉnh và vùng: màn hình, tên, bản đồ. Sửa tên ở `tools/places.txt` rồi chạy `python3 tools/build_places.py` |
| `js/phrases.js` | Câu nói, tạo từ `tools/phrases.txt` bằng `node tools/build_phrases.cjs` (cần kuromoji) |
| `js/text.js` | Romaji cho cả câu, tô đậm từ khóa |
| `js/conj.js` | Chia thể và sinh câu hỏi chia thể |
| `js/grammar.js` | Câu ví dụ và câu luyện tập của bài ngữ pháp |
| `js/formulas.js`, `js/formula.js`, `js/formview.js` | Công thức của 41 bài; cách đọc ký hiệu và kana trên chữ Hán; vẽ khung công thức, bảng chia |
| `js/adjdata.js`, `js/adjective.js` | Bảng tính từ: định nghĩa, từ N4 thêm vào; màn hình |
| `js/vocab.js` | Từ vựng, tạo từ `tools/vocab_n5.txt` bằng `python3 tools/build_vocab.py` |
| `js/book.js` | Sổ từ và trang chi tiết một từ |
| `js/numbers.js` | Chỗ đặt số thứ tự nét, tránh đè lên nét |
| `js/reading.js` | Đối chiếu cách đọc của từ với âm on/kun từng chữ |
| `js/pitch.js`, `js/pitchdata.js`, `data/p/` | Tô đỏ âm đọc cao của từ; số liệu tạo bằng `tools/build_pitch.py` |
| `js/kanji.js`, `data/k/` | Nét viết và cách đọc của mọi kanji, tải theo gói |
| `js/store.js`, `js/merge.js` | Lưu Sổ từ và tiến độ: kho riêng trong Claude, hoặc trong trình duyệt; gộp tiến độ hai máy |
| `js/course.js`, `js/today.js` | Khóa 47 chặng; trang Hôm nay, Hành trình, làm quen |
| `js/kana.js`, `js/kanadata.js` | Khóa bảng chữ; nét viết tạo bằng `tools/build_kana.py` |
| `js/exam.js`, `js/examdata.js` | Thi thử, luyện nghe, đọc hiểu |
| `js/culture.js`, `js/stamps.js` | Chuyện 47 tỉnh và con dấu |
| `js/shadow.js` | Tập nói: đo cao độ, so với mẫu |
| `js/voice.js`, `data/v/` | Giọng đọc; cách thu ở `tools/voice/README.md` |
| `js/hanviet.js`, `js/examples.js`, `js/extra.js`, `js/wordpic.js` | Hán Việt, câu ví dụ (`tools/examples.txt`), hình của từ |
| `js/search.js` | Tìm chữ, đổi kana sang romaji |
| `js/app.js` | Giao diện và buổi học |
| `js/data.js` | Dữ liệu chữ, tạo tự động |
| `sw.js` | Chạy offline |
| `tools/` | Nội dung gốc và script tạo dữ liệu, icon |
| `tests/` | `npm test` soát nội dung, chấm nét, lịch ôn, giọng đọc đủ chưa; `python3 tests/e2e.py` mở mọi màn hình trên trình duyệt thật; `python3 tests/walk.py 13` cho một người học giả đi hết chặng 13 (cần Playwright, ffmpeg) |

Tạo lại `data/k/`: xem hướng dẫn đầu file `tools/build_strokes.py`.

Muốn chỉnh độ khắt khe khi chấm nét, sửa các ngưỡng trong `js/grader.js`, rồi chạy `npm test`: `tests/hand.test.js` đo mức báo lỗi oan trên 101 chữ do người thật viết tay, lấy từ [Kanji Canvas](http://github.com/asdfjkl/kanjicanvas) (MIT, xem `tests/hand.LICENSE.txt`).

## Nguồn

- Tên tỉnh và vùng: danh sách của [Bộ Nội vụ Nhật](https://www.soumu.go.jp/main_content/000323620.pdf); giọng đọc theo [từ điển trọng âm địa danh U-biq](https://accent.u-biq.org/nihon.html), đối chiếu UniDic và Wadoku; bản đồ từ [Natural Earth](https://www.naturalearthdata.com/) (phạm vi công cộng), đã lược đảo nhỏ. Cách chia vùng không có định nghĩa trong luật. Danh sách đủ ở đầu `tools/build_places.py`.
- Nét viết: [KanjiVG](https://kanjivg.tagaini.net), © Ulrich Apel, giấy phép [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). `js/data.js`, `tools/kanjivg/` và các icon dùng dữ liệu này nên theo cùng giấy phép.
- Cách đọc: KANJIDIC2 của [EDRDG](https://www.edrdg.org/), giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), lấy qua [kanji-data](https://github.com/davidluzgouveia/kanji-data). `data/k/` gộp dữ liệu này với nét của KanjiVG.
- Giọng cao thấp (trọng âm Tokyo): chỉ tô khi có ít nhất hai nguồn khớp nhau, hoặc có trong OJAD mà không nguồn nào trái. Từ chưa đủ nguồn thì để trống. Nguồn của từng từ trong app ghi ở `tools/pitch_sources.tsv`.
  - [Kanjium](https://github.com/mifunetoshiro/kanjium), giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): "The pitch accent notation, verb particle data, phonetics, homonyms and other additions or modifications to EDICT, KANJIDIC or KRADFILE were provided by Uros O. through his free database." `js/pitchdata.js` và `data/p/` lấy từ đây nên theo cùng giấy phép.
  - [UniDic](https://clrd.ninjal.ac.jp/unidic/) qua gói [unidic-lite](https://pypi.org/project/unidic-lite/): đối chiếu.
  - [Wadoku](https://www.wadoku.de/) qua [anki_add_pitch](https://github.com/IllDepence/anki_add_pitch): đối chiếu.
  - [OJAD](https://www.gavo.t.u-tokyo.ac.jp/ojad/), Đại học Tokyo: tra từng từ ngày 2027-01-02.
- Giọng đọc: 647 từ do người Nhật đọc. 255 từ của [Kanji alive](https://github.com/kanjialive/kanji-data-media), giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (các tệp `data/v/alive*.mp3`, đã cắt khoảng lặng, cân độ to và nối thành gói). 392 từ từ [bộ ghi âm của Tofugu và WaniKani](https://github.com/tofugu/japanese-vocabulary-pronunciation-audio), giấy phép CC BY-SA 4.0 (các tệp `data/v/human*.mp3` theo cùng giấy phép). Phần còn lại: Supertonic 3 của Supertone Inc. (mô hình giấy phép OpenRAIL-M), nắn cao độ theo OpenJTalk. Máy nghe lại từng đoạn bằng Whisper, chưa có người Nhật nghe kiểm.
- Cách chia động từ: cả 1.233 dạng của 137 động từ trong app khớp với [japanese-verb-conjugator-v2](https://pypi.org/project/japanese-verb-conjugator-v2/); loại từ khớp với [SudachiDict](https://github.com/WorksApplications/SudachiDict) và JMdict. Các cách nói phủ định: [Tofugu](https://www.tofugu.com/japanese-grammar/), [Bunpro](https://bunpro.jp), [Japanese Introductory 1](https://oercollective.caul.edu.au/japanese/).
- Định nghĩa tính từ viết lại bằng tiếng Việt theo nghĩa trong [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html) của EDRDG, giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Từ N4 chọn theo danh sách của [JLPT Sensei](https://jlptsensei.com/jlpt-n4-adjectives-vocabulary-list/) và Nihongo Ichiban. Âm Hán Việt đối chiếu KANJIDIC2.
- Danh sách từ N5: đối chiếu với [Open Anki JLPT Decks](https://github.com/jamsinclair/open-anki-jlpt-decks) (MIT).
- Chuyện 47 tỉnh: món ăn theo 農山漁村の郷土料理百選 (Bộ Nông nghiệp Nhật), nghề thủ công theo danh mục 伝統的工芸品 (Bộ Kinh tế Nhật), di sản thế giới theo Bộ Ngoại giao Nhật. Liên kết ghi dưới từng chuyện. Chuyện nào có phần kể thêm theo kiến thức phổ thông thì app ghi rõ.
- Đề thi thử do app tự soạn, không lấy từ đề thật.
- Phông chữ: Signika, giấy phép SIL OFL 1.1 (`fonts/OFL.txt`).
