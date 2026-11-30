# SitePlan Pro · Xem tiến độ công trình

Ứng dụng web cài từ trình duyệt trên Android và iPhone. Đọc Microsoft Project MPP (định dạng MPP14, Project 2010 trở lên), Microsoft Project XML, XLSX, XLS và CSV. Tệp tối đa 30 MB. Tệp được xử lý trên thiết bị.

- Xem cây WBS, biểu đồ Gantt theo ngày/tuần/tháng, ngày bắt đầu–kết thúc, % hoàn thành, mốc tiến độ và liên kết tiền nhiệm.
- Với bản XML, ứng dụng đọc thêm cờ đường găng và ghi chú. Hãy dùng **File → Save As → XML Format** trong Microsoft Project khi cần các trường này, hoặc khi tệp MPP đời cũ, được bảo vệ bằng mật khẩu hay có cấu trúc bộ đọc hiện tại chưa hỗ trợ.
- Tiến độ chung trên màn hình là mức ước tính theo % hoàn thành và thời lượng của các công việc cấp thấp nhất. App giữ các ngày và % đã lưu trong file, không chạy lại công thức lập lịch của Microsoft Project.
- Tệp mở từ thiết bị có danh sách gần đây và có thể xem ngoại tuyến sau khi ứng dụng tải xong lần đầu. Tệp Drive yêu cầu kết nối mạng và giữ trong phiên xem.

## 1. Đưa ứng dụng lên Vercel

1. Giải nén ZIP. Đưa nội dung thư mục chứa `package.json` và `vercel.json` lên một repository GitHub. Trong Vercel chọn **Add New → Project** và import repository đó. Để Framework Preset là **Other**, thư mục gốc là nơi đặt `package.json`. Cấu hình trong `vercel.json` sẽ chạy `npm run build` và xuất thư mục `dist`.
2. Deploy lần đầu để có địa chỉ HTTPS cố định. Có thể dùng ngay chức năng mở tệp trên thiết bị và dữ liệu mẫu.
3. Tùy chọn dùng Vercel CLI. Chạy `npx vercel --prod` trong thư mục đã giải nén và đăng nhập khi Vercel yêu cầu.

## 2. Bật đăng nhập Google Drive

1. Trong [Google Cloud Console](https://console.cloud.google.com/), tạo/chọn một dự án và bật **Google Drive API**. Trong **Google Auth Platform**, cấu hình **Branding**, **Audience** và thêm phạm vi `https://www.googleapis.com/auth/drive.readonly` trong **Data Access**.
2. Trong **Clients**, tạo OAuth Client ID loại **Web application**. Thêm địa chỉ gốc HTTPS của ứng dụng, ví dụ `https://ten-du-an.vercel.app`, vào **Authorized JavaScript origins**. Nhập phần gốc, không thêm đường dẫn hoặc dấu / cuối. Luồng đăng nhập bật cửa sổ Google dùng OAuth Client ID, không cần nhập Client Secret vào app.
3. Tại **Vercel → Project → Settings → Environment Variables**, thêm `GOOGLE_CLIENT_ID` với OAuth Client ID vừa tạo. Có thể thêm `GOOGLE_DRIVE_FOLDER` bằng URL hoặc ID thư mục tiến độ mặc định. Chọn môi trường Production và deploy lại để áp dụng biến.
4. Nếu nhóm dùng Gmail cá nhân, chọn **External** và thêm từng Gmail vào **Test users** khi chạy thử. Chế độ Testing giới hạn tối đa 100 tài khoản thử và quyền thử hết hạn sau 7 ngày. Nếu cả nhóm thuộc cùng một Google Workspace, có thể dùng **Internal** theo chính sách quản trị. Khi mở rộng cho người dùng bên ngoài, Google có thể yêu cầu xác minh ứng dụng và tên miền do quyền `drive.readonly` thuộc nhóm hạn chế. Có thể dùng trang `/privacy.html` làm cơ sở công bố chính sách dữ liệu. Kiểm tra chính sách Google trước khi phát hành Production.
5. Mở URL Vercel, chọn **Google Drive → Đăng nhập Google** và dùng Gmail được chia sẻ. Nếu trình duyệt trong ứng dụng nhắn tin chặn đăng nhập, mở link bằng Chrome hoặc Safari. Mỗi phiên được cấp có thời hạn, lần sau có thể phải chọn tài khoản lại.

Tham chiếu cấu hình [Google OAuth](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid), [quyền Drive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth), [nhóm người dùng Google OAuth](https://support.google.com/cloud/answer/15549945) và [biến môi trường Vercel](https://vercel.com/docs/environment-variables).

## 3. Cách đưa tiến độ xuống công trường

| Người quản lý tiến độ | Người xem |
| --- | --- |
| Tạo thư mục Google Drive ở chế độ **Bị hạn chế**, chia sẻ quyền **Người xem** cho Gmail của đội. Bảo đảm người xem được tải tệp để app có thể hiển thị. | Mở link app, chọn **Google Drive** và dùng đúng Gmail được chia sẻ. |
| Đưa tệp MPP hoặc XML vào thư mục. Mỗi lần phát hành có thể thay phiên bản của tệp hoặc tải một bản mới. | Dán link thư mục lần đầu. Người quản lý có thể gửi link từ nút **Sao chép link ứng dụng** để tự điền thư mục. |
| Có thể tạo thư mục con theo dự án hoặc theo giai đoạn. | Mở thư mục dự án, bấm **Làm mới** nếu đã mở danh sách. Các tệp mới sửa nằm ở đầu danh sách tệp. Bấm lại vào tệp để xem phiên bản hiện hành. |

Tệp Drive và nội dung tiến độ không đi qua máy chủ Vercel. Đăng xuất trong ứng dụng sẽ đóng bản tiến độ Drive đang xem. Google Drive là nơi duy trì quyền chia sẻ và nơi người phụ trách tải bản cập nhật lên.

## 4. Cài trên điện thoại

- **Android** · Mở địa chỉ Vercel từ Chrome. Bấm **Cài ứng dụng** hoặc menu ⋮ → **Thêm vào màn hình chính** → **Cài đặt**.
- **iPhone** · Mở địa chỉ Vercel bằng Safari. Chọn **Chia sẻ → Thêm vào MH chính → Thêm**. Chọn **Mở dưới dạng ứng dụng web** nếu Safari hiển thị tùy chọn này.

## Kiểm tra trên máy tính

Chạy `npm ci`, `npm run build`, rồi `npm start`. Mở [localhost:4173](http://localhost:4173). Nếu thử đăng nhập với máy cục bộ, đăng ký origin `http://localhost:4173` và đặt `GOOGLE_CLIENT_ID` trước khi chạy build.

Bộ đọc MPP dùng mã từ [MPP Reader](https://github.com/danielestop/mpp-viewer), dựa trên [MPXJ](https://www.mpxj.org/). Mã nguồn của bộ đọc này cùng thông báo bản quyền và giấy phép được giữ trong `vendor/mpp`. SheetJS được đóng gói tại `public/assets`.
