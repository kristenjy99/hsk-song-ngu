# 📖 HSK Song Ngữ — 50 Truyện Luyện Dịch Trung – Việt

Ứng dụng web giúp người học tiếng Trung **luyện đọc và luyện dịch qua truyện ngắn song ngữ Trung – Việt**, chia theo 5 cấp độ **HSK 1 → HSK 5**.

Ứng dụng chạy hoàn toàn trên trình duyệt: **không cần cài đặt, không cần server, không cần tài khoản**. Mọi ghi chú và bản dịch của bạn được lưu ngay trên máy của bạn.

> 🌐 **Dùng thử trực tuyến:** https://kristenjy99.github.io/hsk-song-ngu/
> *(thay `kristenjy99` bằng tên tài khoản GitHub sau khi bật GitHub Pages)*

---

## ✨ Tính năng chính

- **50 truyện song ngữ** – 10 truyện cho mỗi cấp HSK 1 đến HSK 5, kèm bản dịch tiếng Việt mẫu để đối chiếu.
- **Từ vựng trọng tâm** của từng truyện (chữ Hán – pinyin – nghĩa tiếng Việt).
- **Ngữ pháp sử dụng** trong truyện, tự động nhận diện theo từng câu và có giải thích bằng tiếng Việt.
- **Đọc đối chiếu song ngữ** – tự dịch trước, rồi hiện bản dịch mẫu; rê chuột vào một câu để câu tương ứng ở cột kia sáng lên.
- **Ghi chú trên từng câu** – xem giải thích ngữ pháp, tô vàng, gạch chân, thêm ghi chú cá nhân.
- **Tự luyện dịch** – gõ bản dịch của bạn, app đo *độ bao phủ* (số từ vựng trọng tâm bạn đã dùng, độ dài so với bản mẫu), rồi cho xem bản dịch mẫu để so sánh.
- **Thêm nội dung riêng** – nhập thêm truyện, từ vựng, mẫu ngữ pháp từ file `.txt`, `.docx`, `.json`, `.csv` hoặc dán trực tiếp.
- **Sao lưu / khôi phục** dữ liệu cá nhân bằng file `.json`.
- Giao diện **sáng / tối** tự động theo hệ thống, dùng được trên máy tính, tablet và điện thoại.

---

## 🚀 Cài đặt & chạy chương trình

Đây là một trang web tĩnh (HTML + JavaScript thuần), nên có **3 cách** để chạy. Chọn cách phù hợp nhất với bạn.

### Cách 1 — Mở trực tiếp (nhanh nhất)

1. Tải dự án về máy:
   - Bấm nút xanh **Code ▸ Download ZIP** trên trang GitHub của dự án, rồi **giải nén**;
   - hoặc dùng Git:
     ```bash
     git clone https://github.com/kristenjy99/hsk-song-ngu.git
     ```
2. Mở thư mục vừa tải, **nhấp đúp vào file `index.html`**. Trình duyệt sẽ mở ứng dụng ngay.

> 💡 Nên dùng trình duyệt hiện đại, phiên bản mới: **Chrome, Edge, Firefox, Safari**.

### Cách 2 — Chạy bằng server cục bộ (khuyến nghị nếu dùng thường xuyên)

Mở terminal (hoặc Command Prompt / PowerShell) trong thư mục dự án và chạy **một** trong các lệnh sau:

```bash
# Nếu đã cài Python 3
python -m http.server 8000

# Hoặc nếu đã cài Node.js
npx serve .
```

Sau đó mở trình duyệt và truy cập: **http://localhost:8000**

### Cách 3 — Dùng bản online (GitHub Pages)

Nếu chủ dự án đã bật GitHub Pages, bạn chỉ cần mở đường dẫn:

**https://kristenjy99.github.io/hsk-song-ngu/**

Không cần tải hay cài gì cả.

### Yêu cầu

| Hạng mục | Yêu cầu |
|---|---|
| Trình duyệt | Chrome / Edge / Firefox / Safari bản mới |
| Internet | Chỉ cần để tải font Google Fonts (Noto Serif SC, Be Vietnam Pro). Offline vẫn chạy bình thường với font dự phòng của hệ thống. |
| Cài đặt thêm | Không cần |

---

## 📚 Hướng dẫn sử dụng chi tiết

### 1. Chọn cấp độ và truyện

- Ở thanh trên cùng, bấm vào **HSK 1 … HSK 5** để chọn cấp độ.
- Danh sách truyện của cấp đó hiện ở **cột bên trái**. Bấm vào một truyện để mở.
- Trên điện thoại, giao diện tự xếp dọc: danh sách truyện ở trên, nội dung truyện ở dưới.

### 2. Đọc truyện và đối chiếu song ngữ

- Màn hình truyện gồm **nguyên văn tiếng Trung** (cột trái) và ô **Bản dịch của bạn** để tự dịch. **Bản dịch mẫu tiếng Việt được ẩn** cho đến khi bạn bấm **Xem bản dịch mẫu để đối chiếu** – nhờ vậy bạn tự dịch trước rồi mới so sánh.
- Khi đã hiện bản dịch mẫu, **rê chuột** (hoặc **chạm** trên điện thoại) vào một câu: câu tương ứng ở cột bên kia sẽ sáng lên. Các đoạn của hai ngôn ngữ được căn thẳng hàng với nhau.
- Phần **Từ vựng trọng tâm** liệt kê các từ cần nhớ của truyện kèm pinyin và nghĩa.
- Phần **Ngữ pháp sử dụng** tổng hợp các cấu trúc ngữ pháp xuất hiện trong truyện.
- Nút **Xem giải thích ngữ pháp / Ẩn giải thích ngữ pháp** để bật hoặc tắt ghi chú ngữ pháp của từng câu.

### 3. Tô vàng, gạch chân và ghi chú

1. **Bấm vào một câu** (ở nguyên văn hoặc ở bản dịch mẫu) để mở menu của câu đó.
2. Chọn một trong các thao tác:
   - **Xem / Ẩn giải thích ngữ pháp** của câu
   - **Tô vàng / Bỏ tô vàng**
   - **Gạch chân / Bỏ gạch chân**
   - **Thêm ghi chú / Sửa ghi chú** → nhập nội dung → **Lưu ghi chú** (hoặc **Huỷ**)
3. Bấm **Đóng** hoặc bấm ra ngoài menu để thoát.

Ghi chú của bạn được lưu tự động trên trình duyệt, lần sau mở lại vẫn còn.

### 4. Luyện dịch và tự kiểm tra

1. Đọc nguyên văn tiếng Trung, rồi gõ bản dịch của bạn vào ô **Bản dịch của bạn** (bản nháp được lưu tự động theo từng truyện).
2. Bấm **Review bản dịch của tôi** để xem khối **Độ bao phủ** (đo ngay trên máy bạn):
   - Bạn đã dùng được bao nhiêu **từ vựng trọng tâm** trong bản dịch;
   - Số câu và độ dài bản dịch của bạn so với bản mẫu (có cảnh báo nếu quá ngắn).
3. Bấm **Xem bản dịch mẫu để đối chiếu** để hiện cột bản dịch mẫu và so sánh.
4. Muốn làm lại, bấm **Xoá bản dịch của tôi**. Nút này cần bấm **hai lần** trong vòng 4 giây để xác nhận, tránh xoá nhầm.

> ⚠️ Độ bao phủ chỉ mang tính **tham khảo**: app đối chiếu từ khoá và độ dài, không thay thế được giáo viên hay người bản ngữ.

### 5. Thêm nội dung của riêng bạn

Bấm nút **＋ Thêm nội dung** để thêm 3 loại dữ liệu. Dữ liệu này được lưu riêng trong trình duyệt, **không làm thay đổi** 50 truyện gốc.

| Loại | Dùng để | Định dạng file hỗ trợ |
|---|---|---|
| **Truyện** | Thêm truyện mới vào kho | `.txt`, `.docx`, `.json`, `.md` hoặc dán trực tiếp |
| **Từ vựng** | Thêm từ vào kho riêng; từ này hiện trong menu giải thích của mọi câu có chứa nó | `.txt`, `.docx`, `.csv`, `.tsv` |
| **Ngữ pháp** | Thêm mẫu ngữ pháp để app tự nhận diện trong câu | `.txt`, `.docx`, `.tsv` |

**Các bước chung:**

1. Mở **＋ Thêm nội dung** và chọn tab (Truyện / Từ vựng / Ngữ pháp).
2. Chọn file bằng **Chọn file…** hoặc dán nội dung vào ô nhập. Có thể bấm **Tải file mẫu (.txt)** để lấy file mẫu và làm theo.
3. Bấm **Phân tích** để xem trước kết quả và các cảnh báo (nếu có).
4. Kiểm tra xong, bấm **Lưu … vào kho**.

Để xoá nội dung đã thêm, dùng danh sách **Truyện của bạn**, **Từ vựng trong kho**, **Mẫu ngữ pháp thêm** trong cùng cửa sổ này, hoặc nút **Xoá truyện này khỏi kho** trong màn hình đọc.

#### Định dạng nhập liệu

Các file mẫu có sẵn trong thư mục [`mau_nhap_lieu/`](mau_nhap_lieu/):

| File | Nội dung |
|---|---|
| `mau_truyen.txt` / `mau_truyen.docx` | Mẫu truyện (có thể chứa nhiều truyện trong một file) |
| `mau_tu_vung.txt` / `mau_tu_vung.docx` | Mẫu danh sách từ vựng |
| `mau_ngu_phap.txt` | Mẫu danh sách mẫu ngữ pháp |

**Truyện** – mỗi truyện bắt đầu bằng thẻ `@TRUYEN`. Có hai cách khai báo nội dung:

```text
@TRUYEN
cap: 1
tieu_de_cn: 我的早上
tieu_de_vn: Buổi sáng của tôi

@TUVUNG
早上 | zǎoshang | buổi sáng
起床 | qǐchuáng | thức dậy

@NGUPHAP
想 + động từ: muốn làm gì

@CAU
我每天早上七点起床。 || Mỗi sáng tôi thức dậy lúc bảy giờ.
起床以后，我想喝咖啡。 || Thức dậy xong, tôi muốn uống cà phê. || 想 + động từ = muốn làm gì
```

- **`@CAU`** – ghép tay từng cặp câu `中文 || Tiếng Việt || ghi chú` (chính xác nhất);
- **`@TRUNG` + `@VIET`** – dán nguyên văn tiếng Trung và bản dịch, app tự tách câu;
- `@TUVUNG` và `@NGUPHAP` **không bắt buộc**: nếu bỏ trống, app tự gợi ý từ kho từ vựng và bộ nhận diện ngữ pháp.
- Dòng bắt đầu bằng `//` là chú thích, app bỏ qua.

**Từ vựng** – mỗi dòng: `词 | pinyin | nghĩa | cấp` (cột cấp không bắt buộc; chỉ có `词 | nghĩa` cũng được). Có thể dán thẳng từ bảng Word hoặc Excel.

**Ngữ pháp** – mỗi dòng: `cấp | mẫu | giải thích`. Trong mẫu, dấu `…` hoặc `+` là chỗ chèn từ khác, chữ Latin (S, O, V, A, B) là chỗ trống, dấu `/` nghĩa là "hoặc".

### 6. Sao lưu và khôi phục dữ liệu

Vì dữ liệu nằm trong trình duyệt, **hãy sao lưu định kỳ**, nhất là trước khi xoá lịch sử duyệt web hoặc đổi máy:

1. Mở **＋ Thêm nội dung**, kéo xuống mục **Sao lưu / khôi phục**.
2. **Tải file sao lưu (.json)** để lưu dữ liệu đã thêm (truyện, từ vựng, ngữ pháp) về máy.
3. Khi cần, chọn **Khôi phục từ file sao lưu…** để nạp lại.

> ℹ️ Dữ liệu được lưu theo **từng trình duyệt trên từng thiết bị**. Mở app bằng trình duyệt khác, hoặc bằng địa chỉ khác (ví dụ file trực tiếp so với `localhost`), sẽ là một kho dữ liệu riêng.

---

## 🗂️ Cấu trúc thư mục

```text
hsk-song-ngu/
├── index.html            # Giao diện và logic chính của ứng dụng
├── custom_ui.js          # Chức năng "Thêm nội dung", sao lưu / khôi phục
├── import_tools.js       # Bộ phân tích file nhập (.txt / .docx / .json / .csv)
├── grammar_rules.js      # Bộ nhận diện mẫu ngữ pháp trong câu
├── data_hsk1.js … data_hsk5.js   # Dữ liệu 50 truyện (10 truyện / cấp)
├── data_patch.js         # Bản viết lại truyện, ghi đè truyện gốc cùng vị trí
├── mau_nhap_lieu/        # File mẫu để nhập truyện, từ vựng, ngữ pháp
├── docs/
│   └── bao_cao_ngu_phap_vuot_cap.csv   # Báo cáo kiểm tra ngữ pháp vượt cấp
└── README.md
```

## 🛠️ Công nghệ

- HTML5, CSS3, JavaScript thuần (vanilla JS) — không dùng framework, không cần bước build.
- Lưu trữ cá nhân bằng `localStorage` của trình duyệt.
- Font: [Noto Serif SC](https://fonts.google.com/noto/specimen/Noto+Serif+SC) và [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro) (Google Fonts).

## ❓ Câu hỏi thường gặp

**Ghi chú của tôi bị mất?**
Dữ liệu lưu trong trình duyệt nên sẽ mất nếu bạn xoá dữ liệu trang web, dùng chế độ ẩn danh, hoặc đổi trình duyệt/thiết bị. Hãy dùng chức năng sao lưu ở mục 6.

**Chữ Hán hiển thị không đẹp?**
Kiểm tra kết nối Internet để tải font Noto Serif SC. Khi offline, trình duyệt dùng font hệ thống.

**Không nhập được file `.docx`?**
Hãy dùng trình duyệt bản mới. Nếu vẫn lỗi, lưu nội dung thành `.txt` (mã hoá UTF-8) hoặc dán trực tiếp vào ô nhập.

**Tôi muốn đóng góp / báo lỗi?**
Mở một [Issue](../../issues) hoặc gửi Pull Request trên GitHub.

---

Chúc bạn học tiếng Trung vui và hiệu quả! 加油！
