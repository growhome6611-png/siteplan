# SitePlan Pro V3.1 · Xem tiến độ công trình

Ứng dụng web cài từ trình duyệt trên Android và iPhone. Đọc Microsoft Project MPP (định dạng MPP14, Project 2010 trở lên), Microsoft Project XML, XLSX, XLS và CSV. Tệp tối đa 30 MB. Tệp được xử lý trên thiết bị.

## Xem và tra cứu tiến độ

- **Hôm nay** hiển thị công việc chưa hoàn thành đang nằm trong khoảng ngày dự kiến, việc đến hạn từ hôm nay đến hết sáu ngày tiếp theo và việc đã qua ngày kết thúc. Lọc theo hạng mục cấp đầu của WBS. Bấm **Gantt** để nhảy tới một công việc.
- **Bảng & Gantt** căn bảng và biểu đồ trên cùng dòng. Bảng đầy đủ có STT, tên, bắt đầu, thời lượng và kết thúc. Trên điện thoại dọc, bản thu gọn ghim cột tên. Bấm **Đủ cột** để xem cả bảng bằng cách cuộn ngang, hoặc xoay ngang máy và bấm **Toàn màn hình**. Có thu/mở hạng mục, ngày/tuần/tháng, mốc tiến độ, đường hôm nay và mũi tên FS/SS/FF/SF giữa các dòng đang hiện. Ngày hiển thị theo ngày/tháng. Nội dung Trung–Việt trong tệp được giữ nguyên.
- **Nguồn lực** đọc tên, nhóm, loại và công việc được phân công nếu bộ đọc lấy được bảng Resources và Assignments từ MPP/XML. Có thể tìm theo tên hoặc nhóm và nhảy đến Gantt từ danh sách phân công.
- **So sánh tiến độ** mở bản cũ từ thiết bị để đối chiếu với bản đang xem. Chỉ dùng MPP/XML lưu từ cùng một dự án vì UID chỉ xác định công việc trong phạm vi dự án đó. Kết quả gồm thay đổi ngày bắt đầu, ngày kết thúc, tên, % hoàn thành và công việc thêm/bỏ. Mức sớm/lùi tính theo ngày lịch.
- **In / Lưu PDF** trong mục Hôm nay dùng để chia sẻ bản tóm tắt qua Feishu. **PDF Gantt** tạo bố cục A4 ngang theo khoảng ngày đã chọn, lọc theo công việc đang hiển thị. Trình duyệt cung cấp thao tác in hoặc lưu PDF. Bản Gantt trên màn hình hiển thị mũi tên liên kết.
- Với tệp Project 2007 trở về trước hoặc khi cần đọc cờ đường găng và ghi chú, xuất **File → Save As → XML Format** trong Microsoft Project. Phiên bản này đọc trực tiếp định dạng MPP14.
- Tiến độ chung trên màn hình là mức ước tính theo % hoàn thành và thời lượng của các công việc cấp thấp nhất. App giữ các ngày và % đã lưu trong file, không chạy lại công thức lập lịch của Microsoft Project.
- Tệp mở từ thiết bị có danh sách gần đây và có thể xem ngoại tuyến sau khi ứng dụng tải xong lần đầu. Tệp Drive yêu cầu kết nối mạng và giữ trong phiên xem.

## Sửa % ngay trên tệp mở từ máy

Chọn công việc cấp chi tiết trong WBS, Hôm nay hoặc Gantt, bấm **Cập nhật công việc**, sửa % rồi chọn **Lưu trên thiết bị**. Mở lại bản đã lưu qua biểu tượng Lịch sử dự án. Các sửa đổi cục bộ lưu trong trình duyệt. Muốn cả nhóm thấy thay đổi, mở cùng tệp từ Drive và thực hiện cập nhật ở bản dùng chung.

Sau khi triển khai phiên bản mới, nếu app đã cài hiển thị **App update available** hoặc **Tải phiên bản mới**, chọn cập nhật. Đóng toàn bộ cửa sổ SitePlan và mở lại từ đúng địa chỉ Vercel nếu vẫn thấy giao diện cũ.

## Cập nhật chung trên nhiều thiết bị

1. Trên các thiết bị, mở cùng tệp **MPP hoặc Microsoft Project XML** trong thư mục Google Drive chung. Có thể đăng nhập cùng Gmail có quyền truy cập hoặc dùng Gmail riêng cho từng người.
2. Trên thiết bị người phụ trách, bấm **Bật cập nhật** và cấp quyền ghi Drive. Chọn một công việc cấp chi tiết, bấm **Cập nhật công việc**, sửa tên, % hoàn thành, ngày bắt đầu/kết thúc hoặc ghi chú, rồi bấm **Lưu và đồng bộ**. Có thể thêm tên hiển thị để nhóm biết ai đã nhập. Tên hiển thị là dữ liệu tự khai.
3. Các thiết bị đang mở tệp sẽ kiểm tra cập nhật khoảng **15 giây một lần** khi trang đang ở phía trước. Có thể bấm **Đồng bộ** ngay hoặc mở lại trang. Mục **Lịch sử cập nhật** hiện các lần sửa mới nhất của công việc. Cần có mạng để lưu.

Nếu cả đội dùng chung Gmail, quyền Drive giống nhau trên mọi máy. Chế độ xem/chỉnh trên từng máy phục vụ quy trình nội bộ. Muốn chỉ người phụ trách có thể cập nhật, cấp **Người chỉnh sửa** cho Gmail của người đó và **Người xem** cho các Gmail còn lại. Người xem vẫn cần quyền tải tệp tiến độ để app đọc được.

Mỗi bản cập nhật tạo một bản ghi nhỏ trong cùng thư mục Drive và gắn với ID tệp tiến độ và UID công việc. Khi thay phiên bản trên Drive mà giữ nguyên ID tệp, các lần cập nhật áp dụng tiếp vào UID công việc còn tồn tại. Khi tải lên thành một tệp mới với ID mới, bản đó bắt đầu với tập cập nhật riêng. Giữ các tệp **SitePlan - cập nhật …** nếu cần tiếp tục xem lịch sử. Các thiết bị cần dùng cùng ứng dụng OAuth để đọc bản ghi.

Khi hai người sửa các trường khác nhau, app giữ cả hai. Nếu sửa cùng một trường, app hiển thị giá trị ở bản ghi mới hơn theo thời gian ghi trên Drive. Hai trường ngày được lưu cùng nhau. App cập nhật % tổng hợp theo trọng số thời lượng khi có sửa tiến độ. Các thay đổi được lưu và hiển thị trong SitePlan Pro. Tệp MPP/XML nguồn, thời lượng lưu trong tệp và công thức lập lịch của Microsoft Project vẫn được dùng làm dữ liệu gốc. Khi thay đổi ngày trong app, hãy cập nhật lịch chính thức trong Microsoft Project nếu cần tính lại liên kết và thời lượng.

## 1. Đưa ứng dụng lên Vercel

1. Giải nén ZIP. Đưa nội dung thư mục chứa `package.json` và `vercel.json` lên một repository GitHub. Trong Vercel chọn **Add New → Project** và import repository đó. Để Framework Preset là **Other**, thư mục gốc là nơi đặt `package.json`. Cấu hình trong `vercel.json` sẽ chạy `npm run build` và xuất thư mục `dist`.
2. Deploy lần đầu để có địa chỉ HTTPS cố định. Có thể dùng ngay chức năng mở tệp trên thiết bị và dữ liệu mẫu.
3. Tùy chọn dùng Vercel CLI. Chạy `npx vercel --prod` trong thư mục đã giải nén và đăng nhập khi Vercel yêu cầu.

## 2. Bật đăng nhập Google Drive

1. Trong [Google Cloud Console](https://console.cloud.google.com/), tạo/chọn một dự án và bật **Google Drive API**. Trong **Google Auth Platform**, cấu hình **Branding**, **Audience** và thêm phạm vi `https://www.googleapis.com/auth/drive.readonly` cho người xem và `https://www.googleapis.com/auth/drive` cho chế độ **Bật cập nhật** trong **Data Access**. Google chỉ yêu cầu quyền ghi khi người được phép chọn bật chế độ cập nhật.
2. Trong **Clients**, tạo OAuth Client ID loại **Web application**. Thêm địa chỉ gốc HTTPS của ứng dụng, ví dụ `https://ten-du-an.vercel.app`, vào **Authorized JavaScript origins**. Nhập phần gốc, không thêm đường dẫn hoặc dấu / cuối. Luồng đăng nhập bật cửa sổ Google dùng OAuth Client ID, không cần nhập Client Secret vào app.
3. Tại **Vercel → Project → Settings → Environment Variables**, thêm `GOOGLE_CLIENT_ID` với OAuth Client ID vừa tạo. Có thể thêm `GOOGLE_DRIVE_FOLDER` bằng URL hoặc ID thư mục tiến độ mặc định. Chọn môi trường Production và deploy lại để áp dụng biến.
4. Nếu nhóm dùng Gmail cá nhân, chọn **External** và thêm từng Gmail vào **Test users** khi chạy thử. Chế độ Testing giới hạn tối đa 100 tài khoản thử và quyền thử hết hạn sau 7 ngày. Nếu cả nhóm thuộc cùng một Google Workspace, có thể dùng **Internal** theo chính sách quản trị. Khi mở rộng cho người dùng bên ngoài, Google có thể yêu cầu xác minh ứng dụng và tên miền do các quyền Drive này thuộc nhóm hạn chế. Có thể dùng trang `/privacy.html` làm cơ sở công bố chính sách dữ liệu. Kiểm tra chính sách Google trước khi phát hành Production.
5. Mở URL Vercel, chọn **Google Drive → Đăng nhập Google** và dùng Gmail được chia sẻ. Nếu trình duyệt trong ứng dụng nhắn tin chặn đăng nhập, mở link bằng Chrome hoặc Safari. Mỗi phiên được cấp có thời hạn, lần sau có thể phải chọn tài khoản lại.

Tham chiếu cấu hình [Google OAuth](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid), [quyền Drive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth), [nhóm người dùng Google OAuth](https://support.google.com/cloud/answer/15549945) và [biến môi trường Vercel](https://vercel.com/docs/environment-variables).

Có thể thử cấu hình ngay trong app. Vào **Google Drive → Cấu hình đăng nhập Google trên thiết bị**, dùng đúng địa chỉ app hiện trong mục này cho **Authorized JavaScript origins**, dán **OAuth Client ID** và lưu. Cấu hình thử áp dụng cho trình duyệt hiện tại. Để các máy dùng chung, thêm biến GOOGLE_CLIENT_ID trên Vercel cho đúng môi trường rồi triển khai lại.

## 3. Cách đưa tiến độ xuống công trường

1. Tạo **mỗi công trình một thư mục Drive riêng** để phát hành tiến độ. Để chế độ **Bị hạn chế**, chia sẻ quyền **Người xem** cho Gmail của đội và bảo đảm họ được phép tải tệp. Có thể giữ tệp tham khảo ở thư mục khác.
2. Tải bản tiến độ chính thức vào thư mục. Dùng chức năng quản lý phiên bản của Drive để giữ cùng ID khi cần giữ lịch sử SitePlan. Bản phát hành tải lên thành tệp mới có lịch sử cập nhật riêng.
3. Trong ứng dụng, mở đúng thư mục và bấm **Sao chép link mở bản mới nhất**. Người nhận mở link và đăng nhập. Ứng dụng mở tệp tiến độ có thời điểm sửa trên Drive gần nhất, trong thư mục được chỉ định. Nút **Sao chép link ứng dụng** phục vụ việc gửi link danh sách để người nhận tự chọn phiên bản.
4. Khi quay lại tab hoặc khoảng một phút một lần trong lúc trang đang mở, ứng dụng kiểm tra bản cập nhật và hiện **Có bản mới** nếu phát hiện thay đổi. Với tệp chọn thủ công, ứng dụng theo dõi chính tệp đó. Với link bản mới nhất, ứng dụng kiểm tra tệp mới nhất trong thư mục. Bấm thông báo để mở bản cập nhật.

Tệp Drive và nội dung tiến độ không đi qua máy chủ Vercel. Đăng xuất trong ứng dụng sẽ đóng bản tiến độ Drive đang xem. Google Drive là nơi duy trì quyền chia sẻ và nơi người phụ trách tải bản cập nhật lên.

## 4. Cài trên điện thoại

- **Android** · Mở địa chỉ Vercel từ Chrome. Bấm **Cài ứng dụng** hoặc menu ⋮ → **Thêm vào màn hình chính** → **Cài đặt**.
- **iPhone** · Mở địa chỉ Vercel bằng Safari. Chọn **Chia sẻ → Thêm vào MH chính → Thêm**. Chọn **Mở dưới dạng ứng dụng web** nếu Safari hiển thị tùy chọn này.

## Kiểm tra trên máy tính

Chạy `npm ci`, `npm run build`, rồi `npm start`. Mở [localhost:4173](http://localhost:4173). Nếu thử đăng nhập với máy cục bộ, đăng ký origin `http://localhost:4173` và đặt `GOOGLE_CLIENT_ID` trước khi chạy build.

Bộ đọc MPP dùng mã từ [MPP Reader](https://github.com/danielestop/mpp-viewer), dựa trên [MPXJ](https://www.mpxj.org/). Mã nguồn của bộ đọc này cùng thông báo bản quyền và giấy phép được giữ trong `vendor/mpp`. SheetJS được đóng gói tại `public/assets`.

Tham khảo cách tổ chức các chế độ xem và xuất PDF từ [iProject Viewer](https://apps.apple.com/us/app/iproject-viewer/id463199295) và [MPP Viewer](https://apps.apple.com/us/app/mpp-viewer/id6760091078?l=vi).
