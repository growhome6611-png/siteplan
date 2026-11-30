# SitePlan Pro V3.13 · Xem tiến độ công trình

Ứng dụng web cài từ trình duyệt trên Android và iPhone. Đọc Microsoft Project MPP (định dạng MPP14, Project 2010 trở lên), Microsoft Project XML, XLSX, XLS và CSV. Tệp tối đa 30 MB. Tệp được xử lý trên thiết bị.

## Phân cấp hạng mục trong Kế hoạch

Tab **Kế hoạch** hiển thị các hạng mục cha theo cây WBS của dự án. Bấm vào tiêu đề hạng mục để mở hoặc thu gọn nhánh. Bộ lọc theo kỳ và hạng mục vẫn quyết định các công việc được liệt kê. Giữ lại các cấp cha để chỉ rõ đường dẫn WBS, kể cả khi lọc một hạng mục con. Số công việc chỉ tính các đầu việc đáp ứng bộ lọc. Bản in có cùng thứ tự phân cấp và in cả công việc trong các nhánh đang thu gọn.

## Chế độ xem Gantt

- Trong **Bảng & Gantt**, kéo tay nắm giữa bảng và biểu đồ để đổi độ rộng. Trên máy tính có thể chọn tay nắm rồi dùng phím mũi tên. Vuốt ngang từng bên riêng, cuộn dọc sẽ giữ hai bên cùng hàng.
- Bấm **Màn hình ngang** để mở chế độ xem toàn màn hình dành cho Gantt. Nếu trình duyệt không hỗ trợ xoay tự động, hãy xoay điện thoại bằng tay và bật tự xoay của thiết bị.
- Mở **Tùy chọn Gantt** để đổi tỷ lệ ngày/tuần/tháng, nhảy đến ngày, lọc, sắp xếp trong cùng hạng mục, đổi cấp WBS, bật/tắt các cột, in PDF hoặc chuyển sang Kế hoạch, Danh sách WBS và Nguồn lực. Các cột chọn riêng được ghi nhớ trên thiết bị.

## Cột và thông số công việc

- Trong **Tùy chọn Gantt**, bật **Khối lượng**, **Đơn vị**, **KL/ngày**, **Định mức**, **Nguồn lực**, **Liên kết trước** hoặc **Liên kết sau**. Vuốt ngang phía bảng để xem các cột. Tùy chọn này dành cho bảng trên màn hình.
- App nhận các cột có tên tương ứng trong bảng tính và các trường tùy chỉnh được đặt bí danh trong MPP/XML. Ví dụ dùng tên **Khối lượng / Quantity**, **单位 Đơn vị**, **KL/ngày** hoặc **定额 Định mức** trong dữ liệu nguồn. Ô trống hiển thị dấu gạch. KL/ngày và định mức là các giá trị theo dõi riêng.
- Bấm tên công việc cấp chi tiết rồi chọn **Cập nhật công việc** để sửa thông số. Mở tệp trên thiết bị để lưu vào lịch sử của máy, hoặc mở qua Drive bằng tài khoản có quyền chỉnh sửa và chọn **Lưu và đồng bộ**. Mục **Nguồn lực** trong biểu mẫu là nội dung hiển thị của công việc. Để trống ô này sẽ dùng phân công từ tệp gốc nếu có.
- Nhập liên kết trước theo STT trong bảng, ví dụ **12FS+2d, 15SS**. Hỗ trợ FS, SS, FF, SF, độ lệch theo ngày (d) hay phần trăm (%), và dấu chấm thập phân. Liên kết sau được lấy từ liên kết trước của các việc khác. Thay đổi phản ánh trên Gantt với các mũi tên đang bật. Các lần lưu áp dụng trong SitePlan Pro, với ngày kế hoạch giữ nguyên khi sửa liên kết.

## Ngôn ngữ giao diện

Chọn Tiếng Việt, English, 简体中文, 日本語 hoặc 한국어 trong danh sách cạnh nút Google Drive. Ứng dụng tải lại giao diện và ghi nhớ lựa chọn trên thiết bị. Tên dự án, công việc, nguồn lực, nội dung ghi chú do người dùng nhập và dữ liệu mẫu giữ nguyên ngôn ngữ gốc.

## Cảnh báo số ngày chậm

Công tắc **Hiện chậm ước tính** ở đầu trang áp dụng cho các màn hình và bản in. Lựa chọn được ghi nhớ trong trình duyệt. Khi tắt, công việc đang trong hạn hiển thị trạng thái thông thường. Số ngày trễ hạn và % phải đạt vẫn hiển thị.

- **Trễ hạn N ngày** tính theo số ngày lịch đã qua kể từ ngày kết thúc của công việc chưa hoàn thành.
- **Chậm ước tính ≈N ngày** áp dụng cho công việc chi tiết còn trong hạn, khi % thực tế thấp hơn % phải đạt đến hết hôm nay. Số ngày tương đương được tính theo tỷ lệ tiến độ đều trên khoảng ngày bắt đầu–kết thúc. Ví dụ kế hoạch 10 ngày, đến hết ngày thứ 6 đã làm 30% thì chậm khoảng 3 ngày. Phép tính không dùng lịch nghỉ hoặc khối lượng thi công từng ngày.
- Cảnh báo trong kế hoạch và PDF lấy ngày lập làm chuẩn. Mốc tính **Phải đạt** có thể ở tương lai và chỉ dùng để xem mục tiêu của ngày đó.

## Xem và tra cứu tiến độ

- **Hôm nay** hiển thị công việc chưa hoàn thành đang nằm trong khoảng ngày dự kiến, việc đến hạn từ hôm nay đến hết sáu ngày tiếp theo và việc đã qua ngày kết thúc. Mỗi nhóm mở mặc định ở dạng cây WBS có các hạng mục cha. Có thể thu gọn nhánh, lọc cả hạng mục con hoặc đổi sang **Danh sách**. Bấm **Gantt** để nhảy tới một công việc.
- **Bảng & Gantt** căn bảng và biểu đồ trên cùng dòng. Bảng cơ bản có STT, WBS, tên, ngày, thời lượng và %. Trên điện thoại dọc, bản thu gọn ghim cột tên. Bấm **Đủ cột** để xem cả bảng bằng cách cuộn ngang, hoặc xoay ngang máy và bấm **Toàn màn hình**. Có thu/mở hạng mục, ngày/tuần/tháng, mốc tiến độ, đường hôm nay và mũi tên FS/SS/FF/SF giữa các dòng đang hiện. Ngày hiển thị theo ngày/tháng. Nội dung Trung–Việt trong tệp được giữ nguyên.
- **Nguồn lực** đọc tên, nhóm, loại và công việc được phân công nếu bộ đọc lấy được bảng Resources và Assignments từ MPP/XML. Có thể tìm theo tên hoặc nhóm và nhảy đến Gantt từ danh sách phân công.
- **So sánh tiến độ** mở bản cũ từ thiết bị để đối chiếu với bản đang xem. Chỉ dùng MPP/XML lưu từ cùng một dự án vì UID chỉ xác định công việc trong phạm vi dự án đó. Kết quả gồm thay đổi ngày bắt đầu, ngày kết thúc, tên, % hoàn thành và công việc thêm/bỏ. Mức sớm/lùi tính theo ngày lịch.
- **In / Lưu PDF** trong mục Hôm nay dùng để chia sẻ bản tóm tắt qua Feishu. **PDF Gantt** mặc định dùng A3 ngang, có tùy chọn A4 ngang. Mặc định **Vừa chiều ngang (theo tháng)** in toàn bộ khoảng ngày trên mọi trang và chỉ chia theo số dòng. **Chi tiết theo tuần/ngày** chia thêm theo dải thời gian. Trang in có ngày bắt đầu và kết thúc, trục ngày và tháng, mốc hôm nay khi nằm trong khoảng in, và mũi tên liên kết có cả hai đầu trên cùng trang. Công việc có tiền nhiệm ngoài trang được ghi kèm STT của tiền nhiệm.
- Với tệp Project 2007 trở về trước hoặc khi cần đọc cờ đường găng và ghi chú, xuất **File → Save As → XML Format** trong Microsoft Project. Phiên bản này đọc trực tiếp định dạng MPP14.
- Tiến độ chung trên màn hình là mức ước tính theo % hoàn thành và thời lượng của các công việc cấp thấp nhất. App giữ các ngày và % đã lưu trong file, không chạy lại công thức lập lịch của Microsoft Project.
- Tệp mở từ thiết bị có danh sách gần đây và có thể xem ngoại tuyến sau khi ứng dụng tải xong lần đầu. Tệp Drive yêu cầu kết nối mạng và giữ trong phiên xem.

## Kế hoạch thi công và bản in

1. Mở một dự án, chọn tab **Kế hoạch**. Chọn **Đang tiến hành**, **Tuần này**, **Tuần sau**, **Tháng này**, **Tháng sau** hoặc **Trước ngày…**. Tuần tính từ thứ Hai đến Chủ nhật theo ngày Việt Nam.
2. Kỳ tuần và tháng gồm các công việc cấp chi tiết có thời gian giao với kỳ. Có thể lọc hạng mục và ẩn việc đã hoàn thành. Danh sách Đang tiến hành gồm công việc đã ghi nhận % lớn hơn 0 và nhỏ hơn 100, kể cả quá hạn, và công việc có lịch hôm nay nhưng chưa cập nhật %. Hai trường hợp có nhãn khác nhau.
3. Với mốc hạn, chọn một ngày hoặc dùng nút **Tết Dương lịch** và **Tết Âm lịch 2027**. Từ hôm nay đến hết ngày liền trước mốc. Việc giao với kỳ nhưng kết thúc từ mốc trở đi được đánh dấu **Qua mốc**. Tích **Chỉ việc có lịch kết thúc trước mốc** để loại các việc qua mốc. Tết Âm lịch các năm sau và mốc nghỉ riêng của công trường có thể nhập bằng ô ngày.
4. Chọn **Mốc tính % phải đạt** theo cuối kỳ đang xem, hôm nay, cuối tuần/tháng, cuối năm hoặc một ngày tùy chọn. Chọn **Toàn dự án** nếu muốn thấy mọi đầu việc của hạng mục. Cột **Thực tế** lấy % đã cập nhật. Cột **Phải đạt** ước tính theo tỷ lệ ngày lịch đã qua từ đầu đến cuối công việc, tính hết ngày mốc. Trước ngày bắt đầu là 0%, từ ngày kết thúc là 100%, mốc công việc chỉ đạt 100% tại ngày kết thúc. Công việc thiếu ngày hiện dấu gạch. Cách tính không dùng lịch ngày làm việc hoặc phân bổ khối lượng theo ngày.
5. Chọn **In / Lưu PDF kế hoạch**, xem trước, rồi dùng hộp thoại in của trình duyệt. Bản A4 dọc nền trắng, bảng đen có tiêu đề, kỳ báo cáo, nguồn dữ liệu, WBS, ngày và % hoàn thành. Bảng tự chạy tiếp sang trang sau và lặp tiêu đề cột.

## Sửa % ngay trên tệp mở từ máy

Chọn công việc cấp chi tiết trong WBS, Hôm nay hoặc Gantt, bấm **Cập nhật công việc**, kéo thanh **Hoàn thành (%)** từ 0 đến 100 rồi chọn **Lưu trên thiết bị**. Mở lại bản đã lưu qua biểu tượng Lịch sử dự án. Các sửa đổi cục bộ lưu trong trình duyệt. Muốn cả nhóm thấy thay đổi, mở cùng tệp từ Drive và thực hiện cập nhật ở bản dùng chung.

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
3. Bản V3.2 đã tích hợp OAuth Client ID do người quản trị cung cấp. Người dùng có thể bấm **Đăng nhập Google** mà không cần nhập ID. Nếu cần đổi sang một OAuth client khác, đặt biến GOOGLE_CLIENT_ID trên Vercel rồi triển khai lại. Có thể đặt GOOGLE_DRIVE_FOLDER bằng URL hoặc ID thư mục tiến độ mặc định.
4. Nếu nhóm dùng Gmail cá nhân, chọn **External** và thêm từng Gmail vào **Test users** khi chạy thử. Chế độ Testing giới hạn tối đa 100 tài khoản thử và quyền thử hết hạn sau 7 ngày. Nếu cả nhóm thuộc cùng một Google Workspace, có thể dùng **Internal** theo chính sách quản trị. Khi mở rộng cho người dùng bên ngoài, Google có thể yêu cầu xác minh ứng dụng và tên miền do các quyền Drive này thuộc nhóm hạn chế. Có thể dùng trang `/privacy.html` làm cơ sở công bố chính sách dữ liệu. Kiểm tra chính sách Google trước khi phát hành Production.
5. Mở URL Vercel, chọn **Google Drive → Đăng nhập Google** và dùng Gmail được chia sẻ. Nếu trình duyệt trong ứng dụng nhắn tin chặn đăng nhập, mở link bằng Chrome hoặc Safari. Mỗi phiên được cấp có thời hạn, lần sau có thể phải chọn tài khoản lại.

Tham chiếu cấu hình [Google OAuth](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid), [quyền Drive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth), [nhóm người dùng Google OAuth](https://support.google.com/cloud/answer/15549945) và [biến môi trường Vercel](https://vercel.com/docs/environment-variables).

Với OAuth Client ID đã tích hợp, hãy kiểm tra địa chỉ Vercel thực tế đã được thêm vào **Authorized JavaScript origins** của đúng OAuth client. Nếu ứng dụng Google còn ở chế độ Testing, thêm Gmail của nhóm vào danh sách Test users.

### Giữ đăng nhập khi đóng và mở lại app

1. Trong **Vercel → Project → Domains**, chọn địa chỉ Production cố định, dùng cùng địa chỉ này cho mọi lần cài và mở app.
2. Trong Google Cloud, mở đúng OAuth Client ID của SitePlan. Thêm địa chỉ gốc, ví dụ **https://ten-du-an.vercel.app**, vào **Authorized JavaScript origins**. Thêm **https://ten-du-an.vercel.app/api/google-session** vào **Authorized redirect URIs**. Địa chỉ phiên hiện trong ảnh báo lỗi là **https://siteplan-r3c9kgjc0-growhome.vercel.app**. Nếu chọn một địa chỉ Production khác, dùng địa chỉ đó trong cả hai ô và trong biến SITEPLAN_ORIGIN.
3. Thêm ba biến Vercel ở môi trường **Production** và triển khai lại:
   - **SITEPLAN_ORIGIN** là địa chỉ gốc HTTPS cố định, không có dấu gạch chéo ở cuối.
   - **GOOGLE_CLIENT_SECRET** là Client Secret của đúng OAuth client. Nhập trực tiếp vào Vercel, giữ ở phía máy chủ.
   - **SITEPLAN_SESSION_KEY** là chuỗi ngẫu nhiên 64 ký tự hex. Có thể tạo bằng lệnh **openssl rand -hex 32**. Giữ nguyên giá trị này qua các lần triển khai.
4. Mở app trên địa chỉ đã đăng ký và đăng nhập một lần. Nếu dùng PWA đã cài từ địa chỉ phiên cũ, mở địa chỉ chính và cài lại từ đó. Nút **Thoát Drive** kết thúc phiên trên thiết bị hiện tại.

SitePlan lưu phiên xem tối đa 30 ngày trên trình duyệt thông qua cookie mã hóa. Phiên có thể kết thúc sớm nếu người dùng thu hồi quyền, xóa cookie, hoặc cấu hình OAuth của Google giới hạn thời hạn. Quyền cập nhật Drive được bật riêng khi cần. Gói tĩnh có thể dùng đăng nhập tạm thời nếu chức năng phiên trên Vercel chưa được cấu hình.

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
