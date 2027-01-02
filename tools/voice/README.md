# Thu giọng đọc

Ba nghìn đoạn trong `data/v/` được làm bằng các tệp ở đây. Không cần chạy lại khi chỉ dùng app.

1. `jobs.mjs`: gom mọi từ và câu có nút loa trong app, ghi ra `jobs/*.json` dạng `[chữ, giọng, cách đọc]`.
2. `gen.py i n`: đọc bằng Supertonic 3 (`eng.py`), nắn cao độ theo trọng âm của OpenJTalk (`fix.py`, `acc.py`), rồi cho Whisper small nghe lại và chấm (`chk.py`). Đoạn nào nghe chưa khớp thì thử giống ngẫu nhiên khác.
3. `yomi.mjs` và `redo.py`: câu nào Whisper nghe chưa khớp thì thu lại bằng cách đọc kana, chỉ thay khi điểm cao hơn.
4. `kana3.py`, `kana4.py`, `raw4.py`, `mya2.py`: từng âm trong bảng kana và vài từ rất ngắn.
5. `human.py`: lấy 392 từ (app dùng 392) do người Nhật nói giọng Tokyo đọc, của Tofugu và WaniKani (CC BY-SA 4.0).
6. `ka_map.py`, `ka_hear.py`, `ka_merge.py`, `ka_pitch.py`, `ka_pick.py`: chọn từ trong bộ ghi âm Kanji alive (CC BY 4.0). Ghép tệp với từ theo `ka_data.csv`, cho Whisper nghe lại, đo cao độ theo bốn phần của từ rồi so với trọng âm từ điển. Từ nào lên xuống giọng khác từ điển thì không lấy.
7. `adj_find.py`, `adj_pick.py`: tìm và chọn bản thu người thật cho tính từ N4 của bảng tính từ.
8. `VOICE=<thư mục> python3 tools/build_voice.py`: gói lại thành `data/v/`.

Cần: Python với numpy, soundfile, onnxruntime, praat-parselmouth, pyopenjtalk, faster-whisper; ffmpeg; mô hình Supertonic 3 (giấy phép OpenRAIL-M) tải từ gói npm.
Chưa có người nghe kiểm từng đoạn (bộ Kanji alive mới được người dùng nghe thử 30 từ). Việc kiểm chỉ dựa vào máy nghe.
