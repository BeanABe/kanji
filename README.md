# KanjiBud

App cá nhân học tiếng Nhật N5: tập viết kanji, từ mới và ngữ pháp, giải thích bằng tiếng Việt và âm Hán Việt.

Bản 0.9 có đủ 103 chữ N5, chia 9 nhóm chủ đề. JLPT không công bố danh sách chính thức từ năm 2010; bộ này trùng với danh sách cấp 4 của đề cũ.

## App làm gì

- **Sổ từ:** chạm ngôi sao cạnh một từ để lưu; sửa nghĩa, xem âm on/kun của từng chữ, tập viết cả chữ ngoài N5 (hơn 6.600 kanji).
- **Học chữ mới qua 4 bước:** xem thứ tự nét, tô theo nét mờ, viết khi chỉ còn điểm đầu nét, tự viết từ trí nhớ.
- **Chấm từng nét theo tiêu chí đọc được chữ:** viết to, nhỏ, lệch trong ô đều được nhận. App so nét với các nét bạn đã viết (đúng phía, cắt hay không cắt nhau), rồi báo sai thứ tự, ngược chiều, sai hình; dài ngắn chỉ xét với chữ dễ nhầm như 土 và 士. Nguyên tắc theo 常用漢字表の字体・字形に関する指針 (Cục Văn hóa Nhật, 2016).
- **Từ mới:** 344 từ N5 theo 15 chủ đề, học bằng thẻ hai chiều Nhật → Việt và Việt → Nhật, có lịch ôn. Từ bạn lưu vào Sổ từ được học trước.
- **Ngữ pháp N5:** 28 bài ngắn: chia thể danh từ, tính từ い, tính từ な, động từ; trợ từ; mẫu câu. Mỗi bài có ví dụ và phần luyện tập, câu chia thể được sinh tự động.
- **Trang mở đầu:** logo KanjiBud và chú mèo lữ hành trên đường; vuốt tay qua tên app thì từng chữ rung, chạm vào mèo thì mèo nhảy lên vẫy chào. Mở app thì gặp màn hình chào: tên app, mèo thong thả đi ngang, nhạc nền nhẹ và nút Bắt đầu. Nút nốt nhạc ở góc phải để tắt, bật nhạc. Năm nút vào thẳng từng phần.
- **Câu nói hằng ngày:** 32 tình huống (siêu thị, công ty và lab, Kodomoen và tiểu học, nhà hàng, tàu xe, bệnh viện, ủy ban, lễ tết...). Mỗi tình huống có câu sẽ nghe kèm cách đáp, câu muốn nói theo ba cách (ngắn gọn, lịch sự, thân mật), phần luyện tập và lật thẻ.
- **Tỉnh và vùng:** tên chữ Hán của 47 tỉnh, 8 vùng và vài tên vùng hay gặp (関西, 東海...), có bản đồ chạm được, cách đọc kèm giọng, Hán Việt, tỉnh lỵ, tập viết từng chữ, thẻ nhớ và đố vui.
- **Romaji và từ khóa:** câu và từ đều có kana, romaji (tắt được ở Cài đặt); từ khóa được tô đậm.
- **Bảng chữ:** xem tất cả chữ cùng âm on, âm kun và romaji; tick chọn nhiều chữ rồi tập viết lần lượt.
- **Tìm chữ** bằng romaji (`gaku`, `juu`/`jū`/`ju`), hiragana, katakana, kanji, Hán Việt hoặc nghĩa, có dấu hay không dấu đều được.
- **Hai lịch ôn riêng** cho nhận mặt và viết, giãn dần khi bạn nhớ tốt.
- **Chạy offline** sau lần mở đầu tiên. Tiến độ nằm trong máy, có mã sao lưu ở phần Cài đặt.

## Giao diện

Mỗi phần học là một tuyến tàu, mỗi bài là một ga có số (K 01, T 02, N 05). Vòng quanh số ga tô dần theo phần đã học.

| Màu | Dùng cho |
|---|---|
| Xanh `#1557d0` | Tuyến Kanji, mọi màn hình viết |
| Cam `#c24e00` | Tuyến Từ mới, Sổ từ |
| Hồng `#b3305e` | Tuyến Tỉnh và vùng |
| Tím `#7d3cb5` | Tuyến Ngữ pháp |
| Xanh ngọc `#00737f` | Tuyến Câu nói |
| Xanh lá, đỏ | Báo đúng, sai (và hoa điểm mười) |
| Đỏ kèm gạch trên | Âm đọc cao trong từ |
| Vàng `#ffc72c` | Âm kun, chuỗi ngày học |

Màu đặt ở đầu `css/app.css`; `body[data-line]` quyết định màn hình đang ở tuyến nào.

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
| `js/pics.js`, `img/s/` | Tranh minh họa cho cả 32 tình huống; vẽ bằng mã trong `tools/art/`, tạo lại bằng `npm run art`. Tay người dựng theo xương: bắp tay, cẳng tay, bàn tay theo tỷ lệ 5 : 4 : 3 ([Clip Studio](https://www.clipstudio.net/oekaki/archives/164836)), `tests/art.test.js` báo lỗi nếu tay bị kéo dài. Tay cầm đồ vẽ hai lớp, đồ vật kẹp giữa ngón cái và bốn ngón (theo hướng dẫn vẽ của Clip Studio: [cầm điện thoại](https://tips.clip-studio.com/en-us/articles/6887), [cầm bút](https://tips.clip-studio.com/ja-jp/articles/6941)) |
| `img/logo/`, `js/logo.js` | Logo tách thành từng chữ, tạo bằng `tools/build_logo.py` từ hình của chủ app |
| `img/cat/`, `icons/` | Mèo lữ hành: dáng đứng, dáng vẫy, mảnh rời để đi bộ, biểu tượng app; tạo bằng `tools/build_cat.py` từ hình của chủ app |
| `js/music.js` | Nhạc nền: giai điệu viết riêng cho app trên âm giai ヨナ抜き長音階, máy tự tạo tiếng gảy dây (Karplus-Strong), không dùng file nhạc nào |
| `img/road/` | Cảnh đường đi ở trang mở đầu và màn hình chờ, vẽ bằng `tools/build_road.mjs` |
| `js/talk.js` | Màn hình Câu nói |
| `js/place.js`, `js/places.js`, `js/mapdata.js` | Mục Tỉnh và vùng: màn hình, tên, bản đồ. Sửa tên ở `tools/places.txt` rồi chạy `python3 tools/build_places.py` |
| `js/phrases.js` | Câu nói, tạo từ `tools/phrases.txt` bằng `node tools/build_phrases.cjs` (cần kuromoji) |
| `js/text.js` | Romaji cho cả câu, tô đậm từ khóa |
| `js/conj.js` | Chia thể và sinh câu hỏi chia thể |
| `js/grammar.js` | Nội dung bài ngữ pháp |
| `js/vocab.js` | Từ vựng, tạo từ `tools/vocab_n5.txt` bằng `python3 tools/build_vocab.py` |
| `js/book.js` | Sổ từ và trang chi tiết một từ |
| `js/numbers.js` | Chỗ đặt số thứ tự nét, tránh đè lên nét |
| `js/reading.js` | Đối chiếu cách đọc của từ với âm on/kun từng chữ |
| `js/pitch.js`, `js/pitchdata.js`, `data/p/` | Tô đỏ âm đọc cao của từ; số liệu tạo bằng `tools/build_pitch.py` |
| `js/kanji.js`, `data/k/` | Nét viết và cách đọc của mọi kanji, tải theo gói |
| `js/store.js` | Lưu Sổ từ: kho riêng trong Claude, hoặc trong trình duyệt |
| `js/search.js` | Tìm chữ, đổi kana sang romaji |
| `js/app.js` | Giao diện và buổi học |
| `js/data.js` | Dữ liệu chữ, tạo tự động |
| `sw.js` | Chạy offline |
| `tools/` | Nội dung gốc và script tạo dữ liệu, icon |
| `tests/` | `npm test` cho phần chấm nét và lịch ôn; `python3 tests/e2e.py` chạy thử cả buổi học, `python3 tests/e2e_tracks.py` chạy thử Từ mới và Ngữ pháp (cần Playwright, Pillow) |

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
- Phông chữ: Signika, giấy phép SIL OFL 1.1 (`fonts/OFL.txt`).
