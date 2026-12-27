# IT3420 / IT3420E / IT3421 – Ứng dụng Luyện thi Điện tử cho Công nghệ thông tin (HUST)

> **Làm bài trực tuyến ngay (không cần cài đặt):** **[https://anbeokk.github.io/it3420-quiz/](https://anbeokk.github.io/it3420-quiz/)**

Ứng dụng web trắc nghiệm & luyện thi chuyên sâu cho học phần **Điện tử cho Công nghệ thông tin (IT3420 / IT3420E / IT3421 – Đại học Bách khoa Hà Nội)**, được xây dựng bằng **React + Vite + TypeScript + Tailwind CSS + KaTeX**.

Toàn bộ **210 câu hỏi (187 câu duy nhất)** được trích xuất đầy đủ từ 7 tài liệu ôn tập và đối chiếu công thức, thuật ngữ chuẩn theo *Lecture Note v1.2 (27/10/2025)*.

---

## Tính năng nổi bật

- **7 Bộ dữ liệu đầy đủ 100% câu hỏi gốc:**
  1. **Đề thi thử Cuối kỳ số 1 (2024.1)** – 28 câu *(tự giải & kiểm chứng 100%, hỗ trợ chọn sơ đồ mạch DC/AC bằng hình vẽ)*.
  2. **Đề thi thử Cuối kỳ IT3420E (2023.2 – Việt hóa)** – 26 câu *(dịch 100% từ đề tiếng Anh sang thuật ngữ chuẩn bài giảng + bài giải tự luận Mealy FSM)*.
  3. **Đề thi Cuối kỳ IT3420 (2023.1 – Kíp 3)** – 26 câu *(vẽ lại toàn bộ sơ đồ mạch bằng **SVG sắc nét**, đã kiểm chứng và sửa sạch các lỗi viết tay nháp + bài giải Moore FSM `"ICT"`)*.
  4. **Đề thi thử Giữa kỳ IT3420 (2022.1)** – 20 câu *(đối chiếu rõ cả đáp án hệ thống Moodle cũ và phân tích chuẩn theo bài giảng)*.
  5. **Đề thi thử Cuối kỳ IT3420 (2022.1 – Mã đề A)** – 26 câu *(gồm tự luận Moore FSM kiểm tra chẵn lẻ dùng FF-D)*.
  6. **Đề thi thử Cuối kỳ IT3420 (2022.1 – Mã đề B, đã hiệu đính)** – 26 câu *(hiệu đính sạch 100% lỗi dịch máy + tự luận Mealy FSM dùng FF-JK)*.
  7. **Bài tập trong Bài giảng (8 Chương)** – 58 câu *(đủ 44 bài tập có đáp số Chương 1–4 kèm 38 sơ đồ mạch sắc nét + 14 bài tập trọng tâm Chương 5–8)*.
- **Tự động hiện Cách giải chi tiết cho MỌI câu (dù ĐÚNG hay SAI):**
  - Mỗi lời giải gồm: *Kết luận & Đáp án đúng* → *Cảnh báo sai lệch đề gốc (nếu có)* → *Trích dẫn Chương/Mục Lecture Note* → *Các bước tính toán / K-map / bảng kích thích / sơ đồ trạng thái SVG* → *Phân tích phương án nhiễu*.
- **Chấm điểm thông minh cho 4 dạng câu hỏi:**
  - Trắc nghiệm 1 đáp án & Đúng/Sai.
  - Trắc nghiệm chọn sơ đồ mạch điện (A/B/C/D).
  - Điền đáp án ngắn: tự bỏ dấu cách thừa, nhận cả `.` và `,` thập phân, sai số làm tròn nhỏ, bỏ đơn vị đi kèm và **kiểm tra tương đương bảng chân trị cho biểu thức Boole K-map / Quine–McCluskey**.
  - Tự luận thiết kế máy trạng thái hữu hạn (Moore / Mealy) + giải mã LED 7 thanh Cathode chung (có ô nháp & nút xem bài giải mẫu kèm sơ đồ SVG).
- **Linh hoạt chế độ học & lưu tiến độ cục bộ (`localStorage`):**
  - **Luyện tập (Practice Mode):** Chấm ngay từng câu và mở cách giải chi tiết lập tức.
  - **Thi thử (Exam Mode):** Giao diện phòng thi HUST có đồng hồ đếm ngược, bảng điều hướng số câu cắm cờ bên phải, thống kê tỷ lệ đúng theo từng Chương (Chương 1 → 8) sau khi nộp bài.
  - **Ôn theo Chương (1–8)**, **Đề tổng hợp ngẫu nhiên** (tự động loại bỏ câu trùng lặp), **Ôn lại câu sai**, **Đánh dấu (Bookmark)**, phóng to ảnh sơ đồ (**Lightbox**) và **Dark / Light Mode**.

---

## Hướng dẫn cài đặt & sử dụng

### Yêu cầu hệ thống
- Đã cài đặt **Node.js** (phiên bản `18.x` trở lên — tải tại [https://nodejs.org/](https://nodejs.org/)).

### Cách 1: Khởi chạy nhanh bằng file `.bat` (Khuyên dùng trên Windows)
1. Tải (hoặc clone) dự án về máy.
2. Nháy đúp vào tệp **`Chay_On_Thi_IT3420.bat`** ngay trong thư mục dự án.
3. Lần chạy đầu tiên tệp `.bat` sẽ tự động cài đặt các thư viện cần thiết (`npm install`), sau đó khởi chạy server tại `http://localhost:5173/` và **tự động mở trình duyệt**.
4. Giữ cửa sổ dòng lệnh mở trong khi làm bài; bấm `Ctrl + C` hoặc đóng cửa sổ để tắt ứng dụng.

### Cách 2: Khởi chạy bằng dòng lệnh (Windows / macOS / Linux)
Mở Terminal / PowerShell tại thư mục dự án và chạy:

```bash
# 1. Cài đặt thư viện (chỉ cần chạy lần đầu)
npm install

# 2. Khởi chạy chế độ phát triển (Dev Server)
npm run dev
```

Sau đó mở trình duyệt và truy cập địa chỉ **`http://localhost:5173/`**.

> **Lưu ý trên Windows PowerShell:** Nếu PowerShell báo lỗi chặn chạy script `npm.ps1`, hãy thay `npm` bằng `npm.cmd` (ví dụ: `npm.cmd install` và `npm.cmd run dev`).

### Cách 3: Đóng gói bản Production
```bash
npm run build
npm run preview
```

---

## Cấu trúc thư mục

```text
it3420-quiz/
├── Chay_On_Thi_IT3420.bat     # Tệp khởi chạy nhanh trên Windows
├── README.md                  # Tài liệu hướng dẫn sử dụng
├── package.json               # Cấu hình React, Vite, Tailwind CSS, KaTeX
├── public/
│   └── images/
│       ├── exam1/ ... exam6/  # Ảnh sơ đồ mạch cắt từ các đề gốc
│       ├── lecture/           # 38 sơ đồ mạch cắt sắc nét từ Lecture Note v1.2
│       └── svg/               # 15 sơ đồ mạch & sơ đồ trạng thái FSM vẽ bằng SVG
└── src/
    ├── components/            # HomeView, QuizSession, QuestionCard, ExplanationBox, ExamResultView, MathText, ImageLightbox
    ├── data/                  # 7 tệp JSON câu hỏi đã chuẩn hóa & kiểm chứng
    ├── types/                 # Định nghĩa TypeScript schema (quiz.ts)
    └── utils/                 # Bộ chấm điểm linh hoạt (grading.ts) & lưu trữ localStorage (storage.ts)
```

---

## Quy ước ôn tập

- Các câu hỏi có sự sai lệch giữa đáp án hệ thống Moodle cũ / bản nháp viết tay và lý thuyết chuẩn trong *Lecture Note v1.2* đều được gắn hộp cảnh báo **"Đối chiếu đề gốc / Hệ thống cũ"** để bạn nắm rõ cả hai góc nhìn.
- Dữ liệu lịch sử thi, câu sai và câu đánh dấu được lưu trực tiếp trên trình duyệt qua `localStorage` (có thể đặt lại bất cứ lúc nào trong tab **Lịch sử thi**).
