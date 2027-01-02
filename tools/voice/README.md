# Thu giọng đọc

Ba nghìn đoạn trong `data/v/` được làm bằng các tệp ở đây. Không cần chạy lại khi chỉ dùng app.

1. `jobs.mjs`: gom mọi từ và câu có nút loa trong app, ghi ra `jobs/*.json` dạng `[chữ, giọng, cách đọc]`.
2. `gen.py i n`: đọc bằng Supertonic 3 (`eng.py`), nắn cao độ theo trọng âm của OpenJTalk (`fix.py`, `acc.py`), rồi cho Whisper small nghe lại và chấm (`chk.py`). Đoạn nào nghe chưa khớp thì thử giống ngẫu nhiên khác.
3. `yomi.mjs` và `redo.py`: câu nào Whisper nghe chưa khớp thì thu lại bằng cách đọc kana, chỉ thay khi điểm cao hơn.
4. `kana3.py`, `kana4.py`, `raw4.py`, `mya2.py`: từng âm trong bảng kana và vài từ rất ngắn.
5. `human.py`: lấy 392 từ do người Nhật nói giọng Tokyo đọc, của Tofugu và WaniKani (CC BY-SA 4.0).
6. `VOICE=<thư mục> python3 tools/build_voice.py`: gói lại thành `data/v/`.

Cần: Python với numpy, soundfile, onnxruntime, praat-parselmouth, pyopenjtalk, faster-whisper; ffmpeg; mô hình Supertonic 3 (giấy phép OpenRAIL-M) tải từ gói npm.
Chưa có người nghe kiểm từng đoạn. Việc kiểm chỉ dựa vào máy nghe.
