# Runbook vận hành website portfolio

Website nằm trong [`portfolio/portfolio-v1/`](../portfolio/portfolio-v1/README.md). Đây là trang tĩnh, có thể chạy trực tiếp trong trình duyệt mà không cần cài thư viện, mở máy chủ hoặc build.

## Mở website trên Windows

Từ thư mục gốc của repo, chạy lệnh sau trong PowerShell để mở trang bằng trình duyệt mặc định.

```powershell
Invoke-Item -LiteralPath '.\portfolio\portfolio-v1\index.html'
```

Để chạy bằng Microsoft Edge trong VS Code, mở **Run and Debug**, chọn **Open index.html** rồi nhấn **F5**. [Cấu hình hiện tại](../.vscode/launch.json) dùng đường dẫn tuyệt đối. Nếu repo nằm ở vị trí khác, đổi giá trị `file` thành `${workspaceFolder}/portfolio/portfolio-v1/index.html`.

## Kiểm tra sau khi mở

- Cuộn trang để kiểm tra thanh điều hướng luôn ở đầu màn hình. Bấm lần lượt **PROJECTS**, **SKILLS** và **CONTACT** để kiểm tra trang cuộn đến đúng phần và mục tương ứng sáng lên.
- Thu hẹp cửa sổ để kiểm tra nội dung dễ đọc, các mục điều hướng bấm được và trang không bị tràn ngang.
- Kiểm tra ảnh dự án hiển thị. Bấm **Download CV** và mở bản PDF tải xuống để xác nhận đúng phiên bản.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
| --- | --- |
| F5 mở sai trang hoặc báo không tìm thấy tệp | Kiểm tra đường dẫn `file` trong `.vscode/launch.json` hoặc mở trực tiếp bằng lệnh PowerShell ở trên. |
| Trang thiếu định dạng hoặc điều hướng không phản hồi | Kiểm tra `styles.css` và `navigation.js` nằm cùng thư mục với `index.html`. Mở **DevTools → Console** để xem lỗi tải tệp hoặc lỗi JavaScript. |
| Ảnh dự án không hiện hoặc CV không tải được | Kiểm tra `assets/projecthub.jpg` và `assets/Nguyen-Dinh-Tu-CV.pdf` có đúng tên và đúng vị trí. Nếu vừa cập nhật CV, chép bản PDF mới từ `output/ver2/` vào `assets/` rồi thử tải lại. |
| Trình duyệt vẫn hiển thị giao diện cũ | Lưu các tệp đã sửa và nhấn **Ctrl+F5**. Kiểm tra thanh địa chỉ để chắc chắn trình duyệt đang mở đúng bản portfolio. |
