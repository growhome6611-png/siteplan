const siteplanTranslations = {
  "Hiện chậm ước tính": ["Show estimated delay", "显示预计进度滞后", "推定遅れを表示", "예상 지연 표시"],
  "Số ngày trễ hạn tính từ ngày kết thúc đến ngày lập theo ngày lịch.": ["Overdue days are counted in calendar days from the finish date to the report date.", "逾期天数按计划结束日至编制日的日历天数计算。", "期限超過日数は終了日から作成日までの暦日数です。", "기한 초과 일수는 종료일부터 작성일까지의 달력 일수입니다."],
  "Chậm ước tính": ["Estimated delay", "预计进度滞后", "推定遅れ", "예상 진도 지연"],
  "Số ngày chậm tính tại ngày lập theo ngày lịch. Trễ hạn tính từ ngày kết thúc. Chậm ước tính quy đổi phần % còn thiếu so với kế hoạch hôm nay ra số ngày.": ["Delays are measured in calendar days as of the report date. Overdue days count from the finish date. Estimated delay converts the shortfall against today’s planned completion into days.", "截至编制日按日历天计算滞后。逾期从计划结束日算起，预计滞后按今日计划完成率与实际完成率的差值折算。", "遅れは作成日現在の暦日数です。期限超過は終了日から、推定遅れは本日計画との差を日数換算します。", "지연은 작성일 기준 달력 일수입니다. 기한 초과는 종료일을 기준으로 하며 예상 지연은 오늘 계획 대비 부족한 진도를 일수로 환산합니다."],
  "Kế hoạch toàn dự án": ["Project-wide plan", "项目总体计划", "プロジェクト全体計画", "전체 프로젝트 계획"],
  "Toàn dự án": ["Entire project", "整个项目", "プロジェクト全体", "전체 프로젝트"],
  "Mốc tính % phải đạt": ["Target date for planned %", "计划完成率的目标日期", "計画達成率の基準日", "계획 완료율 기준일"],
  "Theo kỳ đang xem": ["End of selected period", "当前报告周期末", "表示中の期間の末日", "선택한 기간의 마지막 날"],
  "Cuối tuần này": ["End of this week", "本周末", "今週末", "이번 주 말"],
  "Cuối tuần sau": ["End of next week", "下周末", "来週末", "다음 주 말"],
  "Cuối tháng này": ["End of this month", "本月底", "今月末", "이번 달 말"],
  "Cuối tháng sau": ["End of next month", "下月底", "来月末", "다음 달 말"],
  "Cuối năm nay": ["End of this year", "本年末", "今年末", "올해 말"],
  "Ngày tùy chọn": ["Custom date", "自选日期", "指定日", "사용자 지정 날짜"],
  "Mốc tính %": ["Target date", "基准日期", "基準日", "기준일"],
  "Thực tế": ["Actual", "实际", "実績", "실적"],
  "Phải đạt": ["Planned", "应达", "計画", "계획"],
  "Chọn ngày để tính % phải đạt.": ["Select a target date to calculate planned completion.", "请选择计算应达完成率的目标日期。", "計画達成率の基準日を選択してください。", "계획 완료율을 계산할 기준일을 선택하세요."],
  "Tính đến hết ngày": ["As of end of day", "截至当日结束", "日末時点", "해당일 종료 기준"],
  "% kế hoạch ước tính theo số ngày lịch từ bắt đầu đến mốc, tính hết ngày mốc. Mốc công việc đạt 100% vào ngày kết thúc.": ["Planned % is estimated from elapsed calendar days through the target day. Milestones reach 100% on their finish date.", "计划百分比按截至目标日期（含当日）的日历天数估算。里程碑在完成日达到 100%。", "計画達成率は基準日を含む経過暦日数から推定します。マイルストーンは終了日に100%となります。", "계획 완료율은 기준일을 포함한 경과 일수로 추정합니다. 마일스톤은 종료일에 100%에 도달합니다."],
  "Gồm các công việc cấp chi tiết trong hạng mục đã chọn.": ["Includes detailed tasks in the selected work package.", "包括所选分项下的明细任务。", "選択した工事項目の詳細タスクが含まれます。", "선택한 공종의 세부 작업을 포함합니다."],
  "Tỷ lệ in": ["Print timescale", "打印时间刻度", "印刷用時間目盛", "인쇄 시간 배율"],
  "Vừa chiều ngang (theo tháng)": ["Fit width (monthly)", "适合页面宽度（月）", "横幅に合わせる（月単位）", "너비 맞춤(월별)"],
  "Chi tiết theo tuần": ["Weekly detail", "按周显示明细", "週単位の詳細", "주별 상세"],
  "Chi tiết theo ngày": ["Daily detail", "按日显示明细", "日単位の詳細", "일별 상세"],
  "Ngày bắt đầu in": ["Print from", "打印起始日期", "印刷開始日", "인쇄 시작일"],
  "Ngày kết thúc in": ["Print through", "打印截止日期", "印刷終了日", "인쇄 종료일"],
  "Chọn khoảng in và tỷ lệ thời gian. Chế độ vừa chiều ngang giữ trọn khoảng ngày trên mọi trang PDF.": ["Select a date range and timescale. Fit width shows the entire date range on every PDF page.", "选择打印范围和时间刻度。适合页面宽度可在 PDF 每页显示完整日期范围。", "印刷期間と時間目盛を選択します。横幅に合わせると、PDFの全ページに期間全体を表示します。", "인쇄 기간과 시간 배율을 선택하세요. 너비 맞춤은 모든 PDF 페이지에 전체 기간을 표시합니다."],
  "Liên kết ngoài trang": ["Off-page predecessors", "跨页前置任务", "別ページの先行タスク", "다른 페이지의 선행 작업"],
  "Khổ giấy": ["Paper size", "纸张尺寸", "用紙サイズ", "용지 크기"],
  "Cây hạng mục": ["WBS tree", "工作分解树", "WBS ツリー", "WBS 트리"],
  "Kiểu xem": ["View", "视图", "表示形式", "보기 방식"],
  "Liên kết chưa được áp dụng vì các liên kết trên Drive đã thay đổi.": ["The dependency was skipped because the links on Drive have changed.", "Drive 上的任务链接已更改，此依赖未应用。", "Drive のリンクが変更されたため、この依存関係は適用されませんでした。", "Drive의 연결이 변경되어 이 종속성이 적용되지 않았습니다."],
  "Khối lượng": ["Quantity", "工程量", "数量", "수량"],
  "Đơn vị": ["Unit", "单位", "単位", "단위"],
  "KL/ngày": ["Quantity/day", "日工程量", "日当たり数量", "일일 작업량"],
  "Định mức": ["Work norm", "定额", "作業原単位", "작업 표준량"],
  "Liên kết trước": ["Predecessors", "前置任务", "先行タスク", "선행 작업"],
  "Liên kết sau": ["Successors", "后续任务", "後続タスク", "후속 작업"],
  "Để trống để dùng phân công từ tệp gốc.": ["Leave blank to use assignments from the source file.", "留空则使用源文件中的资源分配。", "空欄の場合は元ファイルの割り当てを使用します。", "비워 두면 원본 파일의 배정을 사용합니다."],
  "Nhập theo STT. Ví dụ 12FS+2d, 15SS. Liên kết thay đổi trên Gantt, ngày kế hoạch giữ nguyên.": ["Use task IDs, e.g. 12FS+2d, 15SS. Links change on the Gantt chart while schedule dates stay fixed.", "按任务序号输入，例如 12FS+2d, 15SS。甘特图中的链接会更新，计划日期保持不变。", "タスク ID を入力します（例 12FS+2d, 15SS）。ガントチャートのリンクが変わり、計画日は維持されます。", "작업 번호를 입력하세요(예 12FS+2d, 15SS). 간트 차트의 연결이 바뀌며 계획 날짜는 유지됩니다."],
  "Liên kết không hợp lệ. Hãy dùng STT trong dự án, ví dụ 12FS+2d, 15SS.": ["Invalid link. Use task IDs from this project, e.g. 12FS+2d, 15SS.", "链接无效。请使用本项目的任务序号，例如 12FS+2d, 15SS。", "リンクが無効です。このプロジェクトのタスク ID を使用してください（例 12FS+2d, 15SS）。", "잘못된 연결입니다. 이 프로젝트의 작업 번호를 사용하세요(예 12FS+2d, 15SS)."],
  "Một công việc chỉ được chọn một lần trong danh sách liên kết trước.": ["List each predecessor only once.", "每项前置任务只能列出一次。", "各先行タスクは一度だけ指定してください。", "각 선행 작업은 한 번만 입력하세요."],
  "Liên kết này tạo vòng lặp giữa các công việc.": ["This link would create a dependency cycle.", "此链接会导致任务循环依赖。", "このリンクはタスク間の循環依存を作ります。", "이 연결은 작업 간 순환 종속성을 만듭니다."],
  "Thông số vượt quá độ dài cho phép.": ["The value exceeds its character limit.", "输入内容超过字符限制。", "入力値が文字数の上限を超えています。", "입력값이 글자 수 한도를 초과합니다."],
  "SitePlan Pro - Xem Tiến Độ Dự Án Xây Dựng": [
    "SitePlan Pro – Construction Schedule Viewer",
    "SitePlan Pro – 施工进度查看",
    "SitePlan Pro – 工程表ビューア",
    "SitePlan Pro – 공사 일정 뷰어"
  ],
  "Tiến Độ XD": [
    "SitePlan Pro",
    "施工进度",
    "工事進捗",
    "공사 진도"
  ],
  "Chưa mở dự án": [
    "No project open",
    "尚未打开项目",
    "プロジェクト未選択",
    "열린 프로젝트 없음"
  ],
  "Microsoft Project và Excel": [
    "Microsoft Project and Excel",
    "Microsoft Project 和 Excel",
    "Microsoft Project と Excel",
    "Microsoft Project 및 Excel"
  ],
  "Có bản mới": [
    "Update available",
    "有新版本",
    "更新あり",
    "새 버전 있음"
  ],
  "Mở tệp": [
    "Open file",
    "打开文件",
    "ファイルを開く",
    "파일 열기"
  ],
  "Google · Đang kiểm tra phiên": [
    "Google · Checking session",
    "Google · 正在检查会话",
    "Google · セッション確認中",
    "Google · 세션 확인 중"
  ],
  "Google · Chưa đăng nhập": [
    "Google · Signed out",
    "Google · 未登录",
    "Google · 未ログイン",
    "Google · 로그아웃 상태"
  ],
  "Cài ứng dụng": [
    "Install app",
    "安装应用",
    "アプリをインストール",
    "앱 설치"
  ],
  "Đồng bộ": [
    "Sync",
    "同步",
    "同期",
    "동기화"
  ],
  "Bật cập nhật": [
    "Enable editing",
    "启用更新",
    "編集を有効化",
    "편집 활성화"
  ],
  "Tắt cập nhật": [
    "Disable editing",
    "停用更新",
    "編集を無効化",
    "편집 비활성화"
  ],
  "Tổng tiến độ:": [
    "Overall progress:",
    "总体进度：",
    "全体進捗：",
    "전체 진도:"
  ],
  "Đầu việc:": [
    "Tasks:",
    "任务：",
    "タスク：",
    "작업:"
  ],
  "trễ hạn": [
    "overdue",
    "逾期",
    "期限超過",
    "기한 초과"
  ],
  "Thu gọn": [
    "Collapse",
    "收起",
    "折りたたむ",
    "접기"
  ],
  "Mở rộng": [
    "Expand",
    "展开",
    "展開",
    "펼치기"
  ],
  "Tất cả (": [
    "All (",
    "全部（",
    "すべて（",
    "전체 ("
  ],
  "Đang thực hiện (": [
    "In progress (",
    "进行中（",
    "進行中（",
    "진행 중 ("
  ],
  "Trễ hạn (": [
    "Overdue (",
    "逾期（",
    "期限超過（",
    "기한 초과 ("
  ],
  "Đường găng (": [
    "Critical (",
    "关键任务（",
    "クリティカル（",
    "주공정 ("
  ],
  "Hoàn thành (": [
    "Completed (",
    "已完成（",
    "完了（",
    "완료 ("
  ],
  "Hôm nay": [
    "Today",
    "今天",
    "今日",
    "오늘"
  ],
  "Kế hoạch": [
    "Plans",
    "计划",
    "計画",
    "계획"
  ],
  "Danh sách WBS": [
    "WBS list",
    "WBS 列表",
    "WBS 一覧",
    "WBS 목록"
  ],
  "Bảng & Gantt": [
    "Table & Gantt",
    "表格与甘特图",
    "工程表とガント",
    "작업표 및 간트"
  ],
  "Nguồn lực": [
    "Resources",
    "资源",
    "リソース",
    "자원"
  ],
  "Xem Tiến Độ Dự Án Ngoài Công Trường": [
    "Review Construction Progress on Site",
    "在现场查看施工进度",
    "現場で工事進捗を確認",
    "현장에서 공사 진도 확인"
  ],
  "Xem tệp": [
    "View",
    "查看",
    "表示：",
    "보기:"
  ],
  "hoặc Excel từ Google Drive dùng chung hay từ bộ nhớ điện thoại.": [
    "or Excel from a shared Google Drive folder or your device.",
    "或 Excel 文件，可从共享 Google Drive 或设备打开。",
    "または Excel を共有 Google ドライブや端末から開けます。",
    "또는 Excel 파일을 공유 Google Drive나 기기에서 엽니다."
  ],
  "Chọn tệp trên thiết bị": [
    "Choose a local file",
    "选择本地文件",
    "端末のファイルを選択",
    "기기의 파일 선택"
  ],
  "Xem dữ liệu mẫu (Nhà xưởng CN)": [
    "Open factory sample",
    "查看厂房样例",
    "工場のサンプルを開く",
    "공장 샘플 열기"
  ],
  "Mở trực tiếp tệp MPP từ Project 2010 trở lên. Dùng bản XML để xem thêm đường găng và ghi chú hoặc khi tệp MPP đời cũ.": [
    "Open supported Project 2010+ MPP files. Use XML for older MPP files, critical tasks and notes.",
    "可打开支持的 Project 2010 及以上版本 MPP。旧版文件、关键任务和备注请使用 XML。",
    "対応する Project 2010 以降の MPP を開けます。旧版ファイル、クリティカルタスク、メモには XML を使用してください。",
    "지원되는 Project 2010 이상 MPP를 엽니다. 구버전 파일, 주공정 및 메모에는 XML을 사용하세요."
  ],
  "Excel và CSV": [
    "Excel and CSV",
    "Excel 和 CSV",
    "Excel と CSV",
    "Excel 및 CSV"
  ],
  "Tự động nhận diện các cột:": [
    "Recognized columns:",
    "可识别的列：",
    "認識する列：",
    "인식하는 열:"
  ],
  "WBS/STT, Tên công việc, Bắt đầu, Kết thúc, Thời lượng, % Hoàn thành, Ghi chú": [
    "WBS / No., Task Name, Start, Finish, Duration, % Complete, Notes",
    "WBS / 序号、任务名称、开始、结束、工期、完成率、备注",
    "WBS／番号、タスク名、開始、終了、期間、進捗率、メモ",
    "WBS/번호, 작업명, 시작, 종료, 기간, 완료율, 메모"
  ],
  "Dự án mở gần đây": [
    "Recently opened projects",
    "最近打开的项目",
    "最近開いたプロジェクト",
    "최근 연 프로젝트"
  ],
  "Không tìm thấy hạng mục công việc phù hợp": [
    "No matching tasks",
    "没有匹配的任务",
    "該当するタスクがありません",
    "일치하는 작업이 없습니다"
  ],
  "Thử đổi từ khóa tìm kiếm hoặc chọn bộ lọc \"Tất cả\"": [
    "Try another search or select All.",
    "请更换搜索词或选择“全部”。",
    "検索語を変えるか「すべて」を選択してください。",
    "검색어를 바꾸거나 ‘전체’를 선택하세요."
  ],
  "Công việc hôm nay": [
    "Today's tasks",
    "今日任务",
    "今日のタスク",
    "오늘의 작업"
  ],
  "So sánh tiến độ": [
    "Compare schedules",
    "对比进度计划",
    "工程表を比較",
    "일정 비교"
  ],
  "In / Lưu PDF": [
    "Print / Save PDF",
    "打印 / 保存 PDF",
    "印刷／PDF 保存",
    "인쇄 / PDF 저장"
  ],
  "Hạng mục": [
    "Work package",
    "分项工程",
    "工事項目",
    "공종"
  ],
  "Kế hoạch thi công": [
    "Construction plan",
    "施工计划",
    "施工計画",
    "시공 계획"
  ],
  "In / Lưu PDF kế hoạch": [
    "Print / Save plan PDF",
    "打印 / 保存计划 PDF",
    "計画を印刷／PDF 保存",
    "계획 인쇄 / PDF 저장"
  ],
  "Đang tiến hành": [
    "In progress",
    "进行中",
    "進行中",
    "진행 중"
  ],
  "Tuần này": [
    "This week",
    "本周",
    "今週",
    "이번 주"
  ],
  "Tuần sau": [
    "Next week",
    "下周",
    "来週",
    "다음 주"
  ],
  "Tháng này": [
    "This month",
    "本月",
    "今月",
    "이번 달"
  ],
  "Tháng sau": [
    "Next month",
    "下月",
    "来月",
    "다음 달"
  ],
  "Trước ngày…": [
    "Before a date…",
    "指定日期之前…",
    "指定日より前…",
    "지정일 이전…"
  ],
  "Mốc ngày": [
    "Cutoff date",
    "截止日期",
    "基準日",
    "마감 기준일"
  ],
  "Tết Dương lịch": [
    "New Year's Day",
    "元旦",
    "元日",
    "신정"
  ],
  "Tết Âm lịch 2027": [
    "Lunar New Year 2027",
    "2027 年春节",
    "2027年旧正月",
    "2027년 설날"
  ],
  "Chỉ việc có lịch kết thúc trước mốc": [
    "Only tasks finishing before cutoff",
    "仅显示截止日期前结束的任务",
    "基準日より前に終了するタスクのみ",
    "기준일 전에 종료되는 작업만"
  ],
  "Ẩn việc đã hoàn thành": [
    "Hide completed tasks",
    "隐藏已完成任务",
    "完了したタスクを非表示",
    "완료 작업 숨기기"
  ],
  "Nguồn lực và phân công": [
    "Resources and assignments",
    "资源与分配",
    "リソースと割り当て",
    "자원 및 배정"
  ],
  "Tìm tên hoặc nhóm nguồn lực": [
    "Find a resource or group",
    "搜索资源名称或分组",
    "リソース名またはグループを検索",
    "자원 이름 또는 그룹 검색"
  ],
  "Hạng mục tổng": [
    "Summary task",
    "摘要任务",
    "サマリータスク",
    "요약 작업"
  ],
  "Đường găng": [
    "Critical path",
    "关键路径",
    "クリティカルパス",
    "주공정"
  ],
  "Thường": [
    "Standard",
    "普通任务",
    "通常",
    "일반"
  ],
  "Ngày": [
    "Day",
    "日",
    "日",
    "일"
  ],
  "Tuần": [
    "Week",
    "周",
    "週",
    "주"
  ],
  "Tháng": [
    "Month",
    "月",
    "月",
    "월"
  ],
  "Đủ cột": [
    "Full columns",
    "完整列",
    "全列表示",
    "전체 열"
  ],
  "Mũi tên liên kết": [
    "Dependency arrows",
    "依赖箭头",
    "依存関係の矢印",
    "종속 관계 화살표"
  ],
  "Về hôm nay": [
    "Go to today",
    "跳至今天",
    "今日へ移動",
    "오늘로 이동"
  ],
  "Toàn màn hình": [
    "Full screen",
    "全屏",
    "全画面",
    "전체 화면"
  ],
  "Thoát toàn màn hình": [
    "Exit full screen",
    "退出全屏",
    "全画面を終了",
    "전체 화면 종료"
  ],
  "Đến ngày": [
    "Go to date",
    "跳转日期",
    "指定日へ移動",
    "날짜로 이동"
  ],
  "Từ ngày": [
    "From date",
    "起始日期",
    "開始日",
    "시작일"
  ],
  "Tải phiên bản mới": [
    "Load update",
    "载入新版本",
    "新バージョンを読み込む",
    "새 버전 불러오기"
  ],
  "Trễ tiến độ": [
    "Behind schedule",
    "进度滞后",
    "工程遅れ",
    "일정 지연"
  ],
  "Tên công việc": [
    "Task name",
    "任务名称",
    "タスク名",
    "작업명"
  ],
  "Mức độ hoàn thành": [
    "Completion",
    "完成率",
    "進捗率",
    "완료율"
  ],
  "Bắt đầu (Start)": [
    "Start",
    "开始",
    "開始",
    "시작"
  ],
  "Kết thúc (Finish)": [
    "Finish",
    "结束",
    "終了",
    "종료"
  ],
  "Thời lượng": [
    "Duration",
    "工期",
    "期間",
    "기간"
  ],
  "Mã ID / UID": [
    "ID / UID",
    "ID / UID",
    "ID／UID",
    "ID / UID"
  ],
  "Cập nhật công việc": [
    "Update task",
    "更新任务",
    "タスクを更新",
    "작업 업데이트"
  ],
  "Lịch sử cập nhật": [
    "Update history",
    "更新记录",
    "更新履歴",
    "업데이트 이력"
  ],
  "Công việc tiền nhiệm (Predecessors)": [
    "Predecessors",
    "前置任务",
    "先行タスク",
    "선행 작업"
  ],
  "Không có ràng buộc công việc trước": [
    "No predecessors",
    "没有前置任务",
    "先行タスクなし",
    "선행 작업 없음"
  ],
  "Nguồn lực được phân công": [
    "Assigned resources",
    "已分配资源",
    "割り当て済みリソース",
    "배정된 자원"
  ],
  "Ghi chú kỹ thuật / Biện pháp thi công": [
    "Technical notes / Construction methods",
    "技术备注 / 施工方案",
    "技術メモ／施工方法",
    "기술 메모 / 시공 방법"
  ],
  "Không có ghi chú.": [
    "No notes.",
    "无备注。",
    "メモなし。",
    "메모 없음."
  ],
  "Dự án lưu trên máy": [
    "Projects saved on this device",
    "保存在此设备上的项目",
    "端末に保存したプロジェクト",
    "이 기기에 저장된 프로젝트"
  ],
  "Tự động lưu ngoại tuyến trong IndexedDB": [
    "Saved for offline access",
    "已保存，可离线查看",
    "オフラインで利用可能",
    "오프라인에서 사용 가능"
  ],
  "+ Nạp dự án mẫu": [
    "+ Load sample",
    "+ 加载样例",
    "+ サンプルを読み込む",
    "+ 샘플 불러오기"
  ],
  "+ Mở file mới": [
    "+ Open another file",
    "+ 打开其他文件",
    "+ 別のファイルを開く",
    "+ 다른 파일 열기"
  ],
  "Thư mục tiến độ dùng chung": [
    "Shared schedule folder",
    "共享进度计划文件夹",
    "共有工程表フォルダ",
    "공유 일정 폴더"
  ],
  "Đăng nhập Gmail đã được cấp quyền xem.": [
    "Sign in with an authorized Google account.",
    "请使用具备访问权限的 Google 账号登录。",
    "アクセス権のある Google アカウントでログインしてください。",
    "접근 권한이 있는 Google 계정으로 로그인하세요."
  ],
  "Link thư mục Google Drive": [
    "Google Drive folder link",
    "Google Drive 文件夹链接",
    "Google ドライブのフォルダリンク",
    "Google Drive 폴더 링크"
  ],
  "Mở thư mục": [
    "Open folder",
    "打开文件夹",
    "フォルダを開く",
    "폴더 열기"
  ],
  "Đăng nhập Google": [
    "Sign in with Google",
    "使用 Google 登录",
    "Google でログイン",
    "Google로 로그인"
  ],
  "Làm mới": [
    "Refresh",
    "刷新",
    "再読み込み",
    "새로고침"
  ],
  "Sao chép link ứng dụng": [
    "Copy app link",
    "复制应用链接",
    "アプリリンクをコピー",
    "앱 링크 복사"
  ],
  "Sao chép link mở bản mới nhất": [
    "Copy link to latest schedule",
    "复制最新进度计划链接",
    "最新版の工程表リンクをコピー",
    "최신 일정 링크 복사"
  ],
  "Thoát Drive": [
    "Sign out of Drive",
    "退出 Drive",
    "ドライブからログアウト",
    "Drive 로그아웃"
  ],
  "Mở địa chỉ chính của SitePlan": [
    "Open the main SitePlan address",
    "打开 SitePlan 主站",
    "SitePlan のメインサイトを開く",
    "SitePlan 기본 주소 열기"
  ],
  "Cấu hình đăng nhập Google trên thiết bị": [
    "Google sign-in setup on this device",
    "本设备的 Google 登录设置",
    "この端末の Google ログイン設定",
    "이 기기의 Google 로그인 설정"
  ],
  "Trong Google Cloud, bật Drive API và tạo OAuth Client ID loại Web application. Thêm địa chỉ sau vào Authorized JavaScript origins của ứng dụng.": [
    "Enable Drive API in Google Cloud. Create a Web application OAuth client and add the origin below.",
    "在 Google Cloud 启用 Drive API，创建 Web 应用 OAuth 客户端，并将下方地址添加为授权来源。",
    "Google Cloud で Drive API を有効にし、ウェブアプリの OAuth クライアントに下記のオリジンを追加してください。",
    "Google Cloud에서 Drive API를 활성화하고 웹 앱 OAuth 클라이언트에 아래 출처를 추가하세요."
  ],
  "Lưu cấu hình và tải lại": [
    "Save settings and reload",
    "保存设置并重新加载",
    "設定を保存して再読み込み",
    "설정 저장 후 다시 로드"
  ],
  "Cấu hình này áp dụng trên thiết bị hiện tại. Quản trị viên có thể đặt GOOGLE_CLIENT_ID trên Vercel để dùng chung.": [
    "Local setting. Set GOOGLE_CLIENT_ID on Vercel to share it across devices.",
    "设置仅对本设备生效。管理员可在 Vercel 设置 GOOGLE_CLIENT_ID 供所有设备使用。",
    "端末ごとの設定です。全端末で共有するには Vercel で GOOGLE_CLIENT_ID を設定します。",
    "이 기기에만 적용됩니다. 모든 기기에서 사용하려면 Vercel에 GOOGLE_CLIENT_ID를 설정하세요."
  ],
  "Lên một cấp": [
    "Parent folder",
    "上一级",
    "親フォルダへ",
    "상위 폴더"
  ],
  "Dữ liệu và điều khoản": [
    "Data and terms",
    "数据与条款",
    "データと利用規約",
    "데이터 및 약관"
  ],
  "Hoàn thành (%)": [
    "Completion (%)",
    "完成率（%）",
    "進捗率（%）",
    "완료율(%)"
  ],
  "Bắt đầu": [
    "Start",
    "开始",
    "開始",
    "시작"
  ],
  "Kết thúc": [
    "Finish",
    "结束",
    "終了",
    "종료"
  ],
  "Ghi chú": [
    "Notes",
    "备注",
    "メモ",
    "메모"
  ],
  "Tên hiển thị (tùy chọn)": [
    "Display name (optional)",
    "显示名称（可选）",
    "表示名（任意）",
    "표시 이름(선택)"
  ],
  "Lưu và đồng bộ": [
    "Save and sync",
    "保存并同步",
    "保存して同期",
    "저장 및 동기화"
  ],
  "Đóng": [
    "Close",
    "关闭",
    "閉じる",
    "닫기"
  ],
  "So sánh hai bản tiến độ": [
    "Compare two schedule versions",
    "比较两个计划版本",
    "工程表の2つの版を比較",
    "일정 버전 두 개 비교"
  ],
  "Chọn bản cũ đã duyệt từ thiết bị": [
    "Choose the approved previous version",
    "选择设备上已批准的旧版本",
    "承認済みの旧版を端末から選択",
    "기기에서 승인된 이전 버전 선택"
  ],
  "Xuất bảng & Gantt ra PDF": [
    "Export table and Gantt to PDF",
    "导出表格与甘特图 PDF",
    "工程表とガントを PDF に出力",
    "작업표와 간트를 PDF로 내보내기"
  ],
  "Chọn khoảng thời gian. PDF theo các công việc đang hiển thị trong bảng, chia trang theo thời gian và số dòng.": [
    "Choose a date range. Visible tasks are paginated by date and row count.",
    "请选择日期范围。可见任务将按日期和行数分页。",
    "日付範囲を選択してください。表示中のタスクを日付と行数で改ページします。",
    "기간을 선택하세요. 표시된 작업을 날짜와 행 수에 따라 나눕니다."
  ],
  "Cài SitePlan Pro": [
    "Install SitePlan Pro",
    "安装 SitePlan Pro",
    "SitePlan Pro をインストール",
    "SitePlan Pro 설치"
  ],
  "· Mở menu ⋮ → Thêm vào màn hình chính → Cài đặt.": [
    "· Menu ⋮ → Add to Home screen → Install.",
    "· 菜单 ⋮ → 添加到主屏幕 → 安装。",
    "· メニュー ⋮ → ホーム画面に追加 → インストール。",
    "· 메뉴 ⋮ → 홈 화면에 추가 → 설치."
  ],
  "· Bấm Chia sẻ → Thêm vào MH chính → Thêm.": [
    "· Share → Add to Home Screen → Add.",
    "· 分享 → 添加到主屏幕 → 添加。",
    "· 共有 → ホーム画面に追加 → 追加。",
    "· 공유 → 홈 화면에 추가 → 추가."
  ],
  "Đổi giao diện Sáng / Tối": [
    "Toggle light / dark mode",
    "切换浅色 / 深色模式",
    "ライト／ダークを切り替え",
    "라이트 / 다크 모드 전환"
  ],
  "Dự án gần đây": [
    "Recent projects",
    "最近项目",
    "最近のプロジェクト",
    "최근 프로젝트"
  ],
  "Google sẽ yêu cầu cấp quyền ghi Drive để lưu bản cập nhật": [
    "Google requests Drive write access to save updates",
    "Google 将请求 Drive 写入权限以保存更新",
    "更新を保存するには Google ドライブの書き込み権限が必要です",
    "업데이트를 저장하려면 Google Drive 쓰기 권한이 필요합니다"
  ],
  "Tìm mã WBS, tên hạng mục, ghi chú...": [
    "Search WBS, task name or notes…",
    "搜索 WBS、任务名称或备注…",
    "WBS、タスク名、メモを検索…",
    "WBS, 작업명, 메모 검색…"
  ],
  "Thu gọn / Mở rộng toàn bộ cây WBS": [
    "Collapse / expand the WBS tree",
    "收起 / 展开 WBS 层级",
    "WBS ツリー全体を折りたたむ／展開",
    "WBS 트리 전체 접기 / 펼치기"
  ],
  "Chọn kỳ kế hoạch": [
    "Select a planning period",
    "选择计划周期",
    "計画期間を選択",
    "계획 기간 선택"
  ],
  "Bảng công việc và biểu đồ Gantt, cuộn ngang để xem tiếp": [
    "Task table and Gantt chart. Scroll horizontally to see more.",
    "任务表与甘特图，横向滚动查看更多。",
    "タスク表とガントチャート。横にスクロールして続きを表示。",
    "작업표와 간트 차트. 옆으로 스크롤하여 더 보기."
  ],
  "Đóng Google Drive": [
    "Close Google Drive",
    "关闭 Google Drive",
    "Google ドライブを閉じる",
    "Google Drive 닫기"
  ],
  "File tiến độ trong thư mục": [
    "Schedules in this folder",
    "文件夹中的进度计划",
    "フォルダ内の工程表",
    "폴더의 일정 파일"
  ],
  "Chưa xác định": [
    "Not set",
    "未指定",
    "未設定",
    "미정"
  ],
  "Không có phân công đọc được từ tệp.": [
    "No assignments were found in the file.",
    "文件中没有可读取的分配信息。",
    "ファイルから割り当てを確認できません。",
    "파일에서 배정 정보를 찾을 수 없습니다."
  ],
  "Mở bản Microsoft Project XML để xem đường găng": [
    "Open Microsoft Project XML to view the critical path",
    "打开 Microsoft Project XML 以查看关键路径",
    "クリティカルパスを表示するには XML を開いてください",
    "주공정을 보려면 Microsoft Project XML을 여세요"
  ],
  "Mở bản Microsoft Project XML để xem ghi chú.": [
    "Open Microsoft Project XML to view notes.",
    "打开 Microsoft Project XML 查看备注。",
    "メモを表示するには Microsoft Project XML を開いてください。",
    "메모를 보려면 Microsoft Project XML을 여세요."
  ],
  "Không có ghi chú kỹ thuật cho hạng mục này.": [
    "No technical notes for this task.",
    "此任务没有技术备注。",
    "このタスクの技術メモはありません。",
    "이 작업에 기술 메모가 없습니다."
  ],
  "Không thể đọc tệp tiến độ.": [
    "Could not read the schedule file.",
    "无法读取进度计划文件。",
    "工程表ファイルを読み込めません。",
    "일정 파일을 읽을 수 없습니다."
  ],
  "Tệp vượt quá giới hạn 30 MB.": [
    "The file exceeds 30 MB.",
    "文件超过 30 MB。",
    "ファイルが 30 MB を超えています。",
    "파일이 30 MB를 초과합니다."
  ],
  "Định dạng chưa hỗ trợ. Chọn tệp MPP, XML, XLSX, XLS hoặc CSV.": [
    "Choose an MPP, XML, XLSX, XLS or CSV file.",
    "请选择 MPP、XML、XLSX、XLS 或 CSV 文件。",
    "MPP、XML、XLSX、XLS、CSV のいずれかを選択してください。",
    "MPP, XML, XLSX, XLS 또는 CSV 파일을 선택하세요."
  ],
  "Tệp MPP đời cũ. Hãy lưu lại bằng Project 2010 trở lên hoặc xuất XML.": [
    "Legacy MPP. Resave in Project 2010+ or export to XML.",
    "旧版 MPP。请使用 Project 2010 或更新版本另存，或导出 XML。",
    "旧版 MPP です。Project 2010 以降で保存するか、XML に出力してください。",
    "구버전 MPP입니다. Project 2010 이상에서 다시 저장하거나 XML로 내보내세요."
  ],
  "Tệp XML không hợp lệ hoặc bị lỗi định dạng.": [
    "Invalid or malformed XML file.",
    "XML 文件无效或格式有误。",
    "無効な XML または形式エラーです。",
    "XML 파일이 유효하지 않거나 형식이 잘못되었습니다."
  ],
  "Tệp XML không có công việc để hiển thị.": [
    "This XML contains no tasks to display.",
    "此 XML 没有可显示的任务。",
    "表示できるタスクが XML にありません。",
    "이 XML에 표시할 작업이 없습니다."
  ],
  "Tệp Excel trống hoặc không đủ dữ liệu.": [
    "The Excel file is empty or incomplete.",
    "Excel 文件为空或不完整。",
    "Excel ファイルが空、またはデータが不足しています。",
    "Excel 파일이 비어 있거나 데이터가 부족합니다."
  ],
  "Không trích xuất được công việc nào từ tệp Excel.": [
    "No tasks could be extracted from the Excel file.",
    "无法从 Excel 文件提取任务。",
    "Excel ファイルからタスクを抽出できません。",
    "Excel 파일에서 작업을 추출할 수 없습니다."
  ],
  "Đã mở": [
    "Opened",
    "已打开",
    "開きました：",
    "열기 완료:"
  ],
  "Đang mở": [
    "Opening",
    "正在打开",
    "開いています：",
    "여는 중:"
  ],
  "đầu việc": [
    "tasks",
    "项任务",
    "件のタスク",
    "개 작업"
  ],
  "công việc": [
    "tasks",
    "项任务",
    "件のタスク",
    "개 작업"
  ],
  "ngày": [
    "days",
    "天",
    "日",
    "일"
  ],
  "Đã mở dự án mẫu: Nhà xưởng công nghiệp": [
    "Opened the factory sample",
    "已打开厂房样例",
    "工場のサンプルを開きました",
    "공장 샘플을 열었습니다"
  ],
  "Đã xóa dự án khỏi bộ nhớ máy": [
    "Project removed from this device",
    "项目已从此设备删除",
    "端末からプロジェクトを削除しました",
    "이 기기에서 프로젝트를 삭제했습니다"
  ],
  "Đã mở lại:": [
    "Reopened:",
    "已重新打开：",
    "再度開きました：",
    "다시 열었습니다:"
  ],
  "Dữ liệu mẫu": [
    "Sample data",
    "样例数据",
    "サンプルデータ",
    "샘플 데이터"
  ],
  "TỔNG TIẾN ĐỘ": [
    "OVERALL SCHEDULE",
    "总进度",
    "全体工程",
    "전체 일정"
  ],
  "总进度 / TỔNG TIẾN ĐỘ": [
    "OVERALL SCHEDULE",
    "总进度",
    "全体工程",
    "전체 일정"
  ],
  "Mốc tiến độ": [
    "Milestone",
    "里程碑",
    "マイルストーン",
    "마일스톤"
  ],
  "Đang theo kế hoạch hôm nay": [
    "Scheduled today",
    "今日计划任务",
    "今日の予定",
    "오늘 예정"
  ],
  "Đến hạn trong 7 ngày": [
    "Due within 7 days",
    "7 天内到期",
    "7日以内に期限",
    "7일 이내 마감"
  ],
  "Quá hạn": [
    "Overdue",
    "逾期",
    "期限超過",
    "기한 초과"
  ],
  "Tất cả hạng mục": [
    "All work packages",
    "所有分项工程",
    "すべての工事項目",
    "전체 공종"
  ],
  "· Theo ngày và % hoàn thành trong bản đang xem": [
    "· Based on dates and progress in this version",
    "· 按当前版本的日期和完成率",
    "· 表示中の版の日付と進捗率に基づきます",
    "· 현재 버전의 날짜 및 완료율 기준"
  ],
  "Nhân công / thiết bị": [
    "Labor / equipment",
    "人工 / 设备",
    "人員／機材",
    "인력 / 장비"
  ],
  "Vật liệu": [
    "Materials",
    "材料",
    "資材",
    "자재"
  ],
  "Chi phí": [
    "Cost",
    "费用",
    "費用",
    "비용"
  ],
  "Không có công việc.": [
    "No tasks.",
    "没有任务。",
    "タスクがありません。",
    "작업이 없습니다."
  ],
  "Không có công việc phù hợp.": [
    "No matching tasks.",
    "没有符合条件的任务。",
    "該当するタスクがありません。",
    "일치하는 작업이 없습니다."
  ],
  "Không tìm thấy nguồn lực phù hợp.": [
    "No matching resources.",
    "找不到符合条件的资源。",
    "該当するリソースがありません。",
    "일치하는 자원이 없습니다."
  ],
  "Chưa có công việc được phân công.": [
    "No assigned tasks.",
    "未分配任务。",
    "割り当てられたタスクがありません。",
    "배정된 작업이 없습니다."
  ],
  "Chưa có danh sách nguồn lực đọc được. Danh sách lấy từ bảng Resources trong tệp Project.": [
    "No readable resources were found in the Project file.",
    "Project 文件中没有可读取的资源。",
    "Project ファイルからリソースを読み込めません。",
    "Project 파일에서 읽을 수 있는 자원이 없습니다."
  ],
  "Hãy chọn khoảng ngày hợp lệ.": [
    "Choose a valid date range.",
    "请选择有效的日期范围。",
    "有効な日付範囲を選択してください。",
    "유효한 날짜 범위를 선택하세요."
  ],
  "Ngày nằm ngoài phạm vi biểu đồ.": [
    "The date is outside the chart range.",
    "该日期超出图表范围。",
    "日付がグラフの範囲外です。",
    "날짜가 차트 범위를 벗어납니다."
  ],
  "Nội dung công việc": [
    "Task name",
    "任务名称",
    "タスク名",
    "작업명"
  ],
  "Hoàn thành": [
    "Completed",
    "已完成",
    "完了",
    "완료"
  ],
  "Chưa bắt đầu": [
    "Not started",
    "未开始",
    "未開始",
    "미착수"
  ],
  "Theo lịch hôm nay": [
    "Scheduled today",
    "今日计划",
    "今日の予定",
    "오늘 예정"
  ],
  "Công việc đang tiến hành": [
    "Tasks in progress",
    "进行中的任务",
    "進行中のタスク",
    "진행 중인 작업"
  ],
  "Kế hoạch thi công tuần này": [
    "This week's construction plan",
    "本周施工计划",
    "今週の施工計画",
    "이번 주 시공 계획"
  ],
  "Kế hoạch thi công tuần sau": [
    "Next week's construction plan",
    "下周施工计划",
    "来週の施工計画",
    "다음 주 시공 계획"
  ],
  "Kế hoạch thi công tháng này": [
    "This month's construction plan",
    "本月施工计划",
    "今月の施工計画",
    "이번 달 시공 계획"
  ],
  "Kế hoạch thi công tháng sau": [
    "Next month's construction plan",
    "下月施工计划",
    "来月の施工計画",
    "다음 달 시공 계획"
  ],
  "Kế hoạch thi công trước mốc": [
    "Construction plan before cutoff",
    "截止日期前的施工计划",
    "基準日前の施工計画",
    "기준일 이전 시공 계획"
  ],
  "Công việc chung": [
    "General tasks",
    "通用任务",
    "共通タスク",
    "공통 작업"
  ],
  "Tại ngày": [
    "As of",
    "截至",
    "基準日",
    "기준일"
  ],
  "Chọn mốc sau ngày": [
    "Choose a cutoff after",
    "请选择晚于以下日期的截止日期：",
    "次の日付より後の基準日を選択：",
    "다음 날짜 이후의 기준일 선택:"
  ],
  "Gồm công việc có lịch thi công giao với kỳ đã chọn.": [
    "Includes tasks scheduled during any part of this period.",
    "包括施工日期与所选周期重叠的任务。",
    "選択期間と一部でも重なる予定タスクを表示します。",
    "선택 기간과 일정이 겹치는 작업을 포함합니다."
  ],
  "Gồm việc đã ghi nhận tiến độ dưới 100% và việc có lịch hôm nay dù chưa cập nhật %. Việc đang làm nhưng quá hạn vẫn được liệt kê.": [
    "Includes unfinished tasks with progress, and tasks scheduled today without a progress update.",
    "包括已记录进度但未完成的任务，以及今天有计划但未更新进度的任务。",
    "進捗を記録した未完了タスクと、進捗未入力の今日の予定を表示します。",
    "진도가 기록된 미완료 작업과 진도가 입력되지 않은 오늘 예정 작업을 포함합니다."
  ],
  "Chỉ các công việc trong kỳ có ngày kết thúc trước mốc.": [
    "Only tasks in this period that finish before the cutoff.",
    "仅显示本周期内在截止日期前结束的任务。",
    "この期間内で基準日より前に終了するタスクのみ表示します。",
    "이 기간에 해당하며 기준일 전에 종료되는 작업만 표시합니다."
  ],
  "Tính đến hết ngày trước mốc. Công việc kéo dài qua mốc được đánh dấu.": [
    "Includes the day before cutoff. Tasks extending past cutoff are marked.",
    "统计至截止日期前一天。跨过截止日期的任务会标记。",
    "基準日の前日までを対象にし、基準日以降まで続くタスクをマークします。",
    "기준일 전날까지 포함하며 기준일 이후까지 이어지는 작업을 표시합니다."
  ],
  "Đã ẩn việc hoàn thành.": [
    "Completed tasks hidden.",
    "已隐藏完成的任务。",
    "完了したタスクは非表示です。",
    "완료 작업을 숨겼습니다."
  ],
  "Qua mốc": [
    "Beyond cutoff",
    "跨越截止日期",
    "基準日以降",
    "기준일 이후"
  ],
  "Kỳ báo cáo": [
    "Reporting period",
    "报告周期",
    "報告期間",
    "보고 기간"
  ],
  "Ngày lập": [
    "Prepared on",
    "编制日期",
    "作成日",
    "작성일"
  ],
  "Số đầu việc": [
    "Task count",
    "任务数量",
    "タスク数",
    "작업 수"
  ],
  "Nguồn tiến độ": [
    "Schedule source",
    "进度计划来源",
    "工程表の出典",
    "일정 출처"
  ],
  "Công việc / Hạng mục": [
    "Task / Work package",
    "任务 / 分项工程",
    "タスク／工事項目",
    "작업 / 공종"
  ],
  "Trạng thái": [
    "Status",
    "状态",
    "状態",
    "상태"
  ],
  "Thêm mới": [
    "Added",
    "新增",
    "追加",
    "추가"
  ],
  "Đã bỏ khỏi bản mới": [
    "Removed from the new version",
    "已从新版删除",
    "新版から削除",
    "새 버전에서 삭제"
  ],
  "Đang đọc bản cũ…": [
    "Reading previous version…",
    "正在读取旧版本…",
    "旧版を読み込み中…",
    "이전 버전을 읽는 중…"
  ],
  "Tóm tắt tiến độ công trường": [
    "Site progress summary",
    "现场进度摘要",
    "現場進捗の概要",
    "현장 진도 요약"
  ],
  "Ngày xem": [
    "Viewed on",
    "查看日期",
    "表示日",
    "확인일"
  ],
  "Tệp": [
    "File",
    "文件",
    "ファイル",
    "파일"
  ],
  "Thay đổi so với": [
    "Changes from",
    "与以下版本相比的变更",
    "次の版からの変更",
    "다음 버전 대비 변경 사항"
  ],
  "Hiển thị 4 công việc đến hạn sớm nhất.": [
    "Showing the four earliest-due tasks.",
    "显示最早到期的 4 项任务。",
    "期限が近い4件を表示しています。",
    "마감이 가장 빠른 작업 4개를 표시합니다."
  ],
  "Hạn": [
    "Due",
    "截止",
    "期限",
    "마감"
  ],
  "Bản đang xem": [
    "Current version",
    "当前版本",
    "表示中の版",
    "현재 버전"
  ],
  "tệp tiến độ • Bản cập nhật mới nhất ở trên": [
    "schedule files · Latest first",
    "个进度文件 · 最新在前",
    "件の工程表 · 新しい順",
    "개 일정 파일 · 최신순"
  ],
  "Thư mục này chưa có tệp tiến độ.": [
    "This folder has no schedule files.",
    "此文件夹没有进度计划文件。",
    "このフォルダに工程表ファイルがありません。",
    "이 폴더에 일정 파일이 없습니다."
  ],
  "Thư mục": [
    "Folder",
    "文件夹",
    "フォルダ",
    "폴더"
  ],
  "Tệp tiến độ": [
    "Schedule file",
    "进度计划文件",
    "工程表ファイル",
    "일정 파일"
  ],
  "Cập nhật": [
    "Updated",
    "更新",
    "更新",
    "업데이트"
  ],
  "Đã đăng nhập": [
    "Signed in",
    "已登录",
    "ログイン済み",
    "로그인됨"
  ],
  "Đang kiểm tra phiên…": [
    "Checking session…",
    "正在检查会话…",
    "セッションを確認中…",
    "세션 확인 중…"
  ],
  "Thử lại kết nối Google": [
    "Retry Google connection",
    "重试连接 Google",
    "Google への接続を再試行",
    "Google 연결 재시도"
  ],
  "Đã kết nối Google Drive": [
    "Google Drive connected",
    "已连接 Google Drive",
    "Google ドライブに接続済み",
    "Google Drive 연결됨"
  ],
  "Phiên xem được khôi phục khi mở lại app trên thiết bị này.": [
    "Your viewing session resumes when you reopen the app on this device.",
    "在此设备上重新打开应用时会恢复查看会话。",
    "この端末でアプリを開き直すと閲覧セッションが復元されます。",
    "이 기기에서 앱을 다시 열면 보기 세션이 복원됩니다."
  ],
  "Phiên tạm thời. Quản trị viên cần bật phiên lưu trên địa chỉ chính để giữ đăng nhập.": [
    "Temporary session. Ask your administrator to enable saved sessions.",
    "临时会话。请联系管理员启用会话保存。",
    "一時セッションです。管理者にログイン保持の有効化を依頼してください。",
    "임시 세션입니다. 관리자에게 세션 저장 활성화를 요청하세요."
  ],
  "Chưa kết nối được dịch vụ phiên Google.": [
    "Google session service unavailable.",
    "Google 会话服务不可用。",
    "Google セッションサービスに接続できません。",
    "Google 세션 서비스에 연결할 수 없습니다."
  ],
  "Phiên Google đã hết hạn. Hãy đăng nhập lại.": [
    "Your Google session expired. Sign in again.",
    "Google 会话已过期，请重新登录。",
    "Google セッションの有効期限が切れました。再ログインしてください。",
    "Google 세션이 만료되었습니다. 다시 로그인하세요."
  ],
  "Phiên Google tạm thời đã hết hạn. Hãy đăng nhập lại.": [
    "Temporary Google session expired. Sign in again.",
    "Google 临时会话已过期，请重新登录。",
    "Google の一時セッションが期限切れです。再ログインしてください。",
    "임시 Google 세션이 만료되었습니다. 다시 로그인하세요."
  ],
  "Google đã kết thúc phiên. Hãy đăng nhập lại.": [
    "Google ended your session. Sign in again.",
    "Google 已结束会话，请重新登录。",
    "Google セッションが終了しました。再ログインしてください。",
    "Google 세션이 종료되었습니다. 다시 로그인하세요."
  ],
  "Không thể kết nối Google Drive.": [
    "Could not connect to Google Drive.",
    "无法连接 Google Drive。",
    "Google ドライブに接続できません。",
    "Google Drive에 연결할 수 없습니다."
  ],
  "Đã đăng xuất khỏi SitePlan trên thiết bị này.": [
    "Signed out of SitePlan on this device.",
    "已在此设备上退出 SitePlan。",
    "この端末で SitePlan からログアウトしました。",
    "이 기기에서 SitePlan 로그아웃이 완료되었습니다."
  ],
  "Google Drive API chưa được bật trong dự án Google Cloud.": [
    "Enable the Drive API in the Google Cloud project.",
    "请在 Google Cloud 项目中启用 Drive API。",
    "Google Cloud プロジェクトで Drive API を有効にしてください。",
    "Google Cloud 프로젝트에서 Drive API를 활성화하세요."
  ],
  "Google chưa cấp quyền ghi Drive.": [
    "Google did not grant Drive write access.",
    "Google 未授予 Drive 写入权限。",
    "Google ドライブの書き込み権限が付与されていません。",
    "Google Drive 쓰기 권한이 부여되지 않았습니다."
  ],
  "Google chưa cấp quyền đọc Drive.": [
    "Google did not grant Drive read access.",
    "Google 未授予 Drive 读取权限。",
    "Google ドライブの読み取り権限が付与されていません。",
    "Google Drive 읽기 권한이 부여되지 않았습니다."
  ],
  "Hãy chọn đúng tài khoản Google đang dùng để xem.": [
    "Select the same Google account you use to view.",
    "请选择当前用于查看的 Google 账号。",
    "閲覧に使っている Google アカウントを選んでください。",
    "보기에 사용 중인 Google 계정을 선택하세요."
  ],
  "Đang tải danh sách tiến độ…": [
    "Loading schedules…",
    "正在加载进度计划…",
    "工程表を読み込み中…",
    "일정을 불러오는 중…"
  ],
  "Đã bật cập nhật trên thiết bị này.": [
    "Editing enabled on this device.",
    "已在此设备启用更新。",
    "この端末で編集を有効にしました。",
    "이 기기에서 편집을 활성화했습니다."
  ],
  "Đã đồng bộ": [
    "Synced at",
    "同步于",
    "同期時刻：",
    "동기화:"
  ],
  "Đã lưu lên Drive": [
    "Saved to Drive",
    "已保存到 Drive",
    "ドライブに保存しました",
    "Drive에 저장됨"
  ],
  "Đã lưu cập nhật lên Google Drive.": [
    "Update saved to Google Drive.",
    "更新已保存到 Google Drive。",
    "更新を Google ドライブに保存しました。",
    "업데이트를 Google Drive에 저장했습니다."
  ],
  "Đã lưu thay đổi trên thiết bị.": [
    "Changes saved on this device.",
    "更改已保存在此设备上。",
    "変更を端末に保存しました。",
    "변경 사항을 이 기기에 저장했습니다."
  ],
  "Lưu trên thiết bị": [
    "Save on this device",
    "保存到此设备",
    "端末に保存",
    "이 기기에 저장"
  ],
  "Bật cập nhật để chỉnh sửa": [
    "Enable editing to make changes",
    "启用更新以编辑",
    "編集を有効にして変更",
    "변경하려면 편집 활성화"
  ],
  "Đang chờ đồng bộ dữ liệu.": [
    "Waiting to sync.",
    "等待同步。",
    "同期を待っています。",
    "동기화 대기 중입니다."
  ],
  "Đang tải cập nhật từ Drive…": [
    "Loading updates from Drive…",
    "正在从 Drive 加载更新…",
    "ドライブから更新を読み込み中…",
    "Drive에서 업데이트를 불러오는 중…"
  ],
  "Đang lưu lên Drive…": [
    "Saving to Drive…",
    "正在保存到 Drive…",
    "ドライブに保存中…",
    "Drive에 저장하는 중…"
  ],
  "Chưa có thay đổi để lưu.": [
    "No changes to save.",
    "没有可保存的更改。",
    "保存する変更がありません。",
    "저장할 변경 사항이 없습니다."
  ],
  "Chưa có cập nhật.": [
    "No updates yet.",
    "暂无更新。",
    "更新はまだありません。",
    "아직 업데이트가 없습니다."
  ],
  "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.": [
    "Start must be on or before finish.",
    "开始日期不得晚于结束日期。",
    "開始日は終了日以前にしてください。",
    "시작일은 종료일과 같거나 이전이어야 합니다."
  ],
  "Nhập % hoàn thành là số nguyên từ 0 đến 100.": [
    "Enter a whole percentage from 0 to 100.",
    "请输入 0 到 100 之间的整数完成率。",
    "0～100 の整数で進捗率を入力してください。",
    "0~100 사이의 정수로 완료율을 입력하세요."
  ],
  "Tên công việc phải có từ 1 đến 180 ký tự.": [
    "Enter a task name of 1–180 characters.",
    "任务名称须为 1 至 180 个字符。",
    "タスク名は1～180文字で入力してください。",
    "작업명은 1~180자로 입력하세요."
  ],
  "Hiển thị": [
    "Showing",
    "显示",
    "表示",
    "표시"
  ],
  "STT": [
    "No.",
    "序号",
    "番号",
    "번호"
  ],
  "Đến hạn": [
    "Due",
    "到期",
    "期限",
    "마감"
  ],
  "Trang": [
    "Page",
    "页",
    "ページ",
    "페이지"
  ],
  "Tệp trên thiết bị · thay đổi lưu trong ứng dụng trên máy này.": [
    "Local file · changes are saved on this device.",
    "本地文件 · 更改保存在此设备。",
    "ローカルファイル · 変更はこの端末に保存されます。",
    "로컬 파일 · 변경은 이 기기에 저장됩니다."
  ],
  "Lưu vào ứng dụng trên máy này. Muốn chia sẻ, hãy mở tệp tiến độ từ Google Drive.": [
    "Save on this device. Open schedules from Google Drive to share updates.",
    "保存到此设备。如需共享更新，请从 Google Drive 打开进度文件。",
    "端末に保存します。更新を共有するには Google ドライブから工程表を開いてください。",
    "이 기기에 저장합니다. 업데이트를 공유하려면 Google Drive에서 일정을 여세요."
  ],
  "Lưu thay đổi vào Drive. Ngày sửa dùng để theo dõi trên app.": [
    "Save to Drive for shared progress tracking.",
    "保存到 Drive，供共同跟踪进度。",
    "ドライブに保存して進捗を共有します。",
    "Drive에 저장하여 진도를 함께 확인합니다."
  ],
  "Chế độ xem · tài khoản cần quyền chỉnh sửa tệp và thư mục trên Drive.": [
    "Read-only · editing requires access to the Drive file and folder.",
    "仅查看 · 编辑需要 Drive 文件和文件夹的编辑权限。",
    "閲覧専用 · 編集にはドライブのファイルとフォルダの権限が必要です。",
    "보기 전용 · 편집하려면 Drive 파일 및 폴더 권한이 필요합니다."
  ],
  "Có thể cập nhật công việc này.": [
    "This task can be updated.",
    "此任务可更新。",
    "このタスクは更新できます。",
    "이 작업을 업데이트할 수 있습니다."
  ],
  "Hạng mục tổng lấy % từ các công việc cấp chi tiết khi có cập nhật.": [
    "Summary progress is calculated from its subtasks.",
    "汇总进度根据子任务计算。",
    "サマリーの進捗率は子タスクから計算します。",
    "요약 진도는 하위 작업으로 계산됩니다."
  ],
  "Chưa có dự án nào được lưu trên thiết bị này.": [
    "No projects saved on this device.",
    "此设备上没有已保存的项目。",
    "この端末に保存したプロジェクトはありません。",
    "이 기기에 저장된 프로젝트가 없습니다."
  ],
  "Đang xem": [
    "Open",
    "正在查看",
    "表示中",
    "열린 상태"
  ],
  "Xóa khỏi bộ nhớ máy": [
    "Remove from this device",
    "从此设备删除",
    "端末から削除",
    "이 기기에서 삭제"
  ],
  "Găng": [
    "Critical",
    "关键",
    "クリティカル",
    "주공정"
  ],
  "Trễ hạn": [
    "Overdue",
    "逾期",
    "期限超過",
    "기한 초과"
  ],
  "Sửa trên Drive": [
    "Modified on Drive",
    "在 Drive 上修改",
    "ドライブで更新",
    "Drive에서 수정"
  ],
  "Mở trên thiết bị": [
    "Opened on this device",
    "在此设备上打开",
    "端末で開いた日時",
    "이 기기에서 열림"
  ],
  "đầu việc • Mở lúc": [
    "tasks · Opened at",
    "项任务 · 打开时间",
    "件 · 開いた時刻",
    "개 작업 · 연 시간"
  ],
  "Xem Gantt:": [
    "View Gantt:",
    "查看甘特图：",
    "ガントを表示：",
    "간트 보기:"
  ],
  "Đang tải đăng nhập Google. Bấm lại sau khi cửa sổ sẵn sàng.": [
    "Loading Google sign-in. Try again when it is ready.",
    "正在加载 Google 登录，请稍后重试。",
    "Google ログインを準備中です。準備できたら再試行してください。",
    "Google 로그인 준비 중입니다. 잠시 후 다시 시도하세요."
  ],
  "Chọn tài khoản Google trong cửa sổ đăng nhập.": [
    "Choose a Google account in the sign-in window.",
    "请在登录窗口中选择 Google 账号。",
    "ログインウィンドウで Google アカウントを選択してください。",
    "로그인 창에서 Google 계정을 선택하세요."
  ],
  "Dán đường dẫn thư mục Google Drive trước khi mở.": [
    "Paste a Google Drive folder link first.",
    "请先粘贴 Google Drive 文件夹链接。",
    "先に Google ドライブのフォルダリンクを貼り付けてください。",
    "먼저 Google Drive 폴더 링크를 붙여넣으세요."
  ],
  "Dán link thư mục tiến độ đã được chia sẻ cho tài khoản này.": [
    "Paste a schedule folder link shared with this account.",
    "请粘贴与此账号共享的进度文件夹链接。",
    "このアカウントと共有された工程表フォルダのリンクを貼り付けてください。",
    "이 계정에 공유된 일정 폴더 링크를 붙여넣으세요."
  ],
  "Hãy đăng nhập Google để mở thư mục.": [
    "Sign in with Google to open the folder.",
    "请登录 Google 后打开文件夹。",
    "フォルダを開くには Google でログインしてください。",
    "폴더를 열려면 Google로 로그인하세요."
  ],
  "Link thư mục không hợp lệ. Hãy sao chép link thư mục từ Google Drive.": [
    "Invalid folder link. Copy it from Google Drive.",
    "文件夹链接无效，请从 Google Drive 复制。",
    "フォルダリンクが無効です。Google ドライブからコピーしてください。",
    "폴더 링크가 올바르지 않습니다. Google Drive에서 복사하세요."
  ],
  "Link này không trỏ tới thư mục Google Drive đang sử dụng.": [
    "This link is not an active Google Drive folder.",
    "此链接未指向有效的 Google Drive 文件夹。",
    "有効な Google ドライブフォルダへのリンクではありません。",
    "유효한 Google Drive 폴더 링크가 아닙니다."
  ],
  "Google Drive không cho phép thao tác. Hãy kiểm tra quyền xem và tải xuống của tài khoản này.": [
    "Drive denied access. Check this account's permissions.",
    "Drive 拒绝访问，请检查此账号的权限。",
    "ドライブへのアクセスが拒否されました。アカウントの権限を確認してください。",
    "Drive 접근이 거부되었습니다. 이 계정의 권한을 확인하세요."
  ],
  "Không tìm thấy mục này. Hãy kiểm tra link và quyền chia sẻ cho đúng Gmail.": [
    "Item not found. Check the link and sharing permissions.",
    "找不到该项，请检查链接和共享权限。",
    "項目が見つかりません。リンクと共有権限を確認してください。",
    "항목을 찾을 수 없습니다. 링크와 공유 권한을 확인하세요."
  ],
  "Google Drive trả về lỗi": [
    "Google Drive error",
    "Google Drive 错误",
    "Google ドライブエラー",
    "Google Drive 오류"
  ],
  "Chưa đồng bộ được. Bấm Đồng bộ để thử lại.": [
    "Sync failed. Select Sync to try again.",
    "同步失败，请点击同步重试。",
    "同期できませんでした。「同期」で再試行してください。",
    "동기화에 실패했습니다. 동기화를 눌러 다시 시도하세요."
  ],
  "Ngoại tuyến · đang xem bản đã tải.": [
    "Offline · showing the downloaded version.",
    "离线 · 正在查看已加载版本。",
    "オフライン · 読み込み済みの版を表示中。",
    "오프라인 · 불러온 버전 표시 중."
  ],
  "Cần có mạng để lưu lên Drive.": [
    "Connect to the internet to save to Drive.",
    "保存到 Drive 需要网络连接。",
    "ドライブに保存するにはネット接続が必要です。",
    "Drive에 저장하려면 인터넷에 연결하세요."
  ],
  "Ghi chú:": [
    "Notes:",
    "备注：",
    "メモ：",
    "메모:"
  ],
  "Tên công việc:": [
    "Task name:",
    "任务名称：",
    "タスク名：",
    "작업명:"
  ],
  "Đã xóa ghi chú": [
    "Notes cleared",
    "备注已清除",
    "メモを消去済み",
    "메모 삭제됨"
  ],
  "lùi": [
    "later",
    "推迟",
    "遅く",
    "늦음"
  ],
  "sớm": [
    "earlier",
    "提前",
    "早く",
    "빠름"
  ],
  "Đổi tên từ": [
    "Renamed from",
    "原任务名称",
    "変更前の名称",
    "변경 전 이름"
  ],
  "thay đổi ·": [
    "changed ·",
    "项变更 ·",
    "件変更 ·",
    "개 변경 ·"
  ],
  "thêm mới ·": [
    "added ·",
    "项新增 ·",
    "件追加 ·",
    "개 추가 ·"
  ],
  "bỏ khỏi bản mới": [
    "removed",
    "项移除",
    "件削除",
    "개 삭제"
  ],
  "· Chọn hai bản lưu từ cùng một dự án để đối chiếu theo UID.": [
    "· Choose versions from the same project to compare by UID.",
    "· 请选择同一项目的两个版本，按 UID 比较。",
    "· 同じプロジェクトの版を選んで UID で比較します。",
    "· 동일 프로젝트의 버전을 선택하여 UID로 비교하세요."
  ],
  "Khoảng thời gian này không có công việc đang hiển thị.": [
    "No visible tasks in this period.",
    "该时间段内没有可见任务。",
    "この期間に表示できるタスクはありません。",
    "이 기간에 표시할 작업이 없습니다."
  ],
  "Báo cáo vượt 100 trang. Hãy thu hẹp khoảng thời gian hoặc lọc theo hạng mục.": [
    "Over 100 pages. Narrow the date range or filter tasks.",
    "超过 100 页，请缩小日期范围或筛选任务。",
    "100ページを超えます。期間を短くするかタスクを絞り込んでください。",
    "100페이지를 초과합니다. 기간을 줄이거나 작업을 필터링하세요."
  ],
  "Dữ liệu và điều khoản sử dụng": [
    "Data and terms of use",
    "数据与使用条款",
    "データと利用規約",
    "데이터 및 이용 약관"
  ],
  "Dữ liệu và điều khoản | SitePlan Pro": [
    "Data and terms | SitePlan Pro",
    "数据与条款 | SitePlan Pro",
    "データと利用規約 | SitePlan Pro",
    "데이터 및 약관 | SitePlan Pro"
  ],
  "Dữ liệu Google Drive": [
    "Google Drive data",
    "Google Drive 数据",
    "Google ドライブのデータ",
    "Google Drive 데이터"
  ],
  "Tệp mở từ thiết bị": [
    "Local files",
    "本地文件",
    "ローカルファイル",
    "로컬 파일"
  ],
  "Điều khoản sử dụng": [
    "Terms of use",
    "使用条款",
    "利用規約",
    "이용 약관"
  ],
  "Kết nối trong Tài khoản Google": [
    "Google Account connections",
    "Google 账号连接",
    "Google アカウントの連携",
    "Google 계정 연결"
  ],
  "Bảng & Gantt ·": [
    "Table & Gantt ·",
    "表格与甘特图 ·",
    "工程表とガント ·",
    "작업표 및 간트 ·"
  ],
  "· Hạn": [
    "· Due",
    "· 截止",
    "· 期限",
    "· 마감"
  ],
  "· Kết thúc": [
    "· Finish",
    "· 结束",
    "· 終了",
    "· 종료"
  ],
  "Chưa có Google OAuth Client ID. Điền cấu hình bên dưới để bật đăng nhập.": [
    "Set a Google OAuth Client ID below to enable sign-in.",
    "请在下方设置 Google OAuth 客户端 ID 以启用登录。",
    "下記で Google OAuth クライアント ID を設定するとログインできます。",
    "아래에 Google OAuth 클라이언트 ID를 설정하여 로그인을 활성화하세요."
  ],
  "Google chưa cho phép địa chỉ": [
    "Google has not authorized",
    "Google 尚未授权此地址：",
    "Google が許可していないアドレス：",
    "Google에 등록되지 않은 주소:"
  ],
  ". Thêm địa chỉ này vào Authorized JavaScript origins.": [
    ". Add this URL to Authorized JavaScript origins.",
    "。请将此地址添加到 Authorized JavaScript origins。",
    "。Authorized JavaScript origins に追加してください。",
    ". Authorized JavaScript origins에 이 주소를 추가하세요."
  ],
  "0 trễ hạn": [
    "0 overdue",
    "0 项逾期",
    "期限超過 0 件",
    "기한 초과 0건"
  ],
  "0 ngày": [
    "0 days",
    "0 天",
    "0日",
    "0일"
  ],
  "Có ghi chú": [
    "Has notes",
    "有备注",
    "メモあり",
    "메모 있음"
  ],
  "Không nhận diện được cột \"Tên công việc / Hạng mục\" trong file Excel.": [
    "The Excel file has no recognizable task-name column.",
    "Excel 文件中找不到可识别的任务名称列。",
    "Excel ファイルに認識できるタスク名の列がありません。",
    "Excel 파일에서 작업명 열을 찾을 수 없습니다."
  ],
  "Tệp XML có khai báo DTD. Hãy xuất lại XML từ Microsoft Project.": [
    "Export the XML again from Microsoft Project without a DTD.",
    "请从 Microsoft Project 重新导出不含 DTD 的 XML。",
    "Microsoft Project から DTD を含まない XML を再出力してください。",
    "Microsoft Project에서 DTD 없이 XML을 다시 내보내세요."
  ],
  "Thư viện đọc Excel chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.": [
    "Excel reader is unavailable. Check your network connection.",
    "Excel 读取组件不可用，请检查网络。",
    "Excel リーダーを利用できません。ネットワークを確認してください。",
    "Excel 리더를 사용할 수 없습니다. 네트워크를 확인하세요."
  ],
  "Đọc MPP quá thời gian. Hãy thử mở bản Microsoft Project XML.": [
    "MPP reading timed out. Try Microsoft Project XML.",
    "MPP 读取超时，请尝试 Microsoft Project XML。",
    "MPP の読み込みがタイムアウトしました。XML をお試しください。",
    "MPP 읽기 시간이 초과되었습니다. Microsoft Project XML을 사용해 보세요."
  ],
  "Tệp MPP có mật khẩu mở. Hãy xuất bản XML từ Microsoft Project để đọc trong ứng dụng.": [
    "The MPP is password-protected. Export XML from Microsoft Project.",
    "MPP 受密码保护，请从 Microsoft Project 导出 XML。",
    "MPP はパスワードで保護されています。Microsoft Project から XML を出力してください。",
    "MPP가 암호로 보호되어 있습니다. Microsoft Project에서 XML로 내보내세요."
  ],
  "Chưa hỗ trợ cấu trúc MPP này. Hãy xuất XML từ Microsoft Project.": [
    "Unsupported MPP structure. Export XML from Microsoft Project.",
    "不支持此 MPP 结构，请从 Microsoft Project 导出 XML。",
    "この MPP 構造には対応していません。Microsoft Project から XML を出力してください。",
    "지원하지 않는 MPP 구조입니다. Microsoft Project에서 XML로 내보내세요."
  ],
  "Không đọc được công việc từ tệp MPP. Hãy kiểm tra tệp hoặc xuất bản XML.": [
    "Could not read MPP tasks. Check the file or export XML.",
    "无法读取 MPP 任务，请检查文件或导出 XML。",
    "MPP のタスクを読み込めません。ファイルを確認するか XML を出力してください。",
    "MPP 작업을 읽을 수 없습니다. 파일을 확인하거나 XML로 내보내세요."
  ],
  "Không tải được bộ đọc MPP. Hãy tải lại ứng dụng hoặc dùng tệp XML.": [
    "Could not load the MPP reader. Reload the app or use XML.",
    "无法加载 MPP 读取组件，请重载应用或使用 XML。",
    "MPP リーダーを読み込めません。アプリを再読み込みするか XML を使用してください。",
    "MPP 리더를 불러올 수 없습니다. 앱을 다시 로드하거나 XML을 사용하세요."
  ],
  "Hãy chọn hai bản Microsoft Project MPP hoặc XML lưu từ cùng một dự án để đối chiếu theo UID.": [
    "Choose two MPP or XML versions of the same project to compare by UID.",
    "请选择同一项目的两个 MPP 或 XML 版本，按 UID 比较。",
    "同じプロジェクトの MPP または XML を2つ選び、UID で比較します。",
    "동일 프로젝트의 MPP 또는 XML 버전 2개를 선택하여 UID로 비교하세요."
  ],
  "Có UID trùng trong tệp. Hãy xuất lại hai bản từ Microsoft Project.": [
    "Duplicate UIDs found. Export both files from Microsoft Project again.",
    "文件有重复的 UID，请从 Microsoft Project 重新导出这两个文件。",
    "UID が重複しています。Microsoft Project から2つのファイルを再出力してください。",
    "UID가 중복됩니다. Microsoft Project에서 두 파일을 다시 내보내세요."
  ],
  "Hai bản không có công việc trùng UID. Hãy kiểm tra lại tệp đã chọn.": [
    "No matching task UIDs. Check the selected files.",
    "没有匹配的任务 UID，请检查所选文件。",
    "一致するタスク UID がありません。選んだファイルを確認してください。",
    "일치하는 작업 UID가 없습니다. 선택한 파일을 확인하세요."
  ],
  "Bấm Đăng nhập Google để chọn tài khoản.": [
    "Select Sign in with Google to choose an account.",
    "点击使用 Google 登录，选择账号。",
    "「Google でログイン」でアカウントを選択してください。",
    "Google로 로그인을 눌러 계정을 선택하세요."
  ],
  "Chưa tải được dịch vụ đăng nhập Google. Kiểm tra mạng rồi thử lại.": [
    "Google sign-in could not load. Check the network and retry.",
    "无法加载 Google 登录。请检查网络后重试。",
    "Google ログインを読み込めません。ネットワークを確認して再試行してください。",
    "Google 로그인을 불러올 수 없습니다. 네트워크를 확인하고 다시 시도하세요."
  ],
  "Trình duyệt đã chặn cửa sổ Google. Cho phép cửa sổ bật lên rồi thử lại.": [
    "The browser blocked Google’s popup. Allow popups and retry.",
    "浏览器阻止了 Google 弹窗。请允许弹窗后重试。",
    "Google のポップアップがブロックされました。許可して再試行してください。",
    "브라우저가 Google 팝업을 차단했습니다. 팝업을 허용하고 다시 시도하세요."
  ],
  "Đăng nhập Google chưa hoàn tất. Bấm để thử lại.": [
    "Google sign-in was not completed. Select to retry.",
    "Google 登录未完成，请点击重试。",
    "Google ログインが完了していません。もう一度押してください。",
    "Google 로그인이 완료되지 않았습니다. 다시 시도하세요."
  ],
  "Google chưa cấp quyền đọc Drive. Đăng nhập lại và chọn quyền xem tệp Drive.": [
    "Sign in again and allow Drive read access.",
    "请重新登录并允许读取 Drive。",
    "再ログインし、ドライブの読み取りを許可してください。",
    "다시 로그인하여 Drive 읽기 권한을 허용하세요."
  ],
  "Google đang giới hạn yêu cầu. Hãy thử lại sau.": [
    "Google rate limit reached. Try again later.",
    "Google 请求已达上限，请稍后重试。",
    "Google の利用制限に達しました。後で再試行してください。",
    "Google 요청 한도에 도달했습니다. 나중에 다시 시도하세요."
  ],
  "Chủ sở hữu đã giới hạn quyền tải xuống của tệp này.": [
    "The owner restricted downloads for this file.",
    "所有者限制了此文件的下载。",
    "所有者がこのファイルのダウンロードを制限しています。",
    "소유자가 이 파일의 다운로드를 제한했습니다."
  ],
  "Đã sao chép link thư mục. Người nhận cần được cấp quyền trên Drive.": [
    "Folder link copied. Recipients need Drive access.",
    "文件夹链接已复制，接收者需要 Drive 访问权限。",
    "フォルダリンクをコピーしました。受信者にはドライブのアクセス権が必要です。",
    "폴더 링크를 복사했습니다. 받는 사람에게 Drive 접근 권한이 필요합니다."
  ],
  "Đã sao chép link mở bản mới nhất. Dùng một thư mục riêng cho mỗi công trình.": [
    "Latest-version link copied. Use a separate folder for each project.",
    "最新版本链接已复制。请为每个项目使用独立文件夹。",
    "最新版リンクをコピーしました。プロジェクトごとに別のフォルダを使用してください。",
    "최신 버전 링크를 복사했습니다. 프로젝트마다 별도 폴더를 사용하세요."
  ],
  "Hãy bật cập nhật trước khi lưu.": [
    "Enable editing before saving.",
    "保存前请启用更新。",
    "保存前に編集を有効にしてください。",
    "저장하기 전에 편집을 활성화하세요."
  ],
  "Chưa lưu được trên thiết bị. Kiểm tra quyền lưu của trình duyệt.": [
    "Could not save locally. Check browser storage permissions.",
    "无法保存到设备，请检查浏览器存储权限。",
    "端末に保存できません。ブラウザーのストレージ権限を確認してください。",
    "기기에 저장할 수 없습니다. 브라우저 저장 권한을 확인하세요."
  ],
  "Google Drive chưa trả về đầy đủ dữ liệu.": [
    "Google Drive returned incomplete data.",
    "Google Drive 返回的数据不完整。",
    "Google ドライブからすべてのデータを取得できませんでした。",
    "Google Drive에서 일부 데이터만 반환되었습니다."
  ],
  "Drive chưa xác nhận. Bấm lưu lại để kiểm tra.": [
    "Drive has not confirmed the update. Save again to check.",
    "Drive 尚未确认更新，请再次保存以核实。",
    "ドライブによる確認がまだです。もう一度保存して確認してください。",
    "Drive에서 업데이트를 확인하지 못했습니다. 다시 저장하여 확인하세요."
  ],
  "Drive chưa xác nhận được bản cập nhật. Bấm lưu lại để kiểm tra.": [
    "Drive has not confirmed the update. Save again to check.",
    "Drive 尚未确认更新，请再次保存以核实。",
    "ドライブによる確認がまだです。もう一度保存して確認してください。",
    "Drive에서 업데이트를 확인하지 못했습니다. 다시 저장하여 확인하세요."
  ],
  "· Trang": [
    "· Page",
    "· 页码",
    "· ページ",
    "· 페이지"
  ],
  "Mã công việc #": [
    "Task ID #",
    "任务编号 #",
    "タスク ID #",
    "작업 ID #"
  ],
  "Google Drive đang giới hạn yêu cầu. Hãy thử lại sau.": [
    "Google Drive rate limit reached. Try again later.",
    "Google Drive 请求过多，请稍后重试。",
    "Google ドライブの利用制限に達しました。後で再試行してください。",
    "Google Drive 요청 한도에 도달했습니다. 나중에 다시 시도하세요."
  ],
  "Tệp vượt quá giới hạn 30 MB. Hãy mở tệp tiến độ nhỏ hơn.": [
    "Choose a schedule file under 30 MB.",
    "请选择小于 30 MB 的进度计划文件。",
    "30 MB 未満の工程表を選択してください。",
    "30 MB 미만의 일정 파일을 선택하세요."
  ],
  "Chưa kiểm tra được phiên Google. Hãy thử lại khi có mạng.": [
    "Connect to the internet and retry the Google session check.",
    "请连接网络后重新检查 Google 会话。",
    "ネットに接続して Google セッションを再確認してください。",
    "인터넷에 연결한 후 Google 세션을 다시 확인하세요."
  ],
  "Chưa đăng xuất được phiên đã lưu. Kiểm tra kết nối và thử lại.": [
    "Could not sign out. Check the network and retry.",
    "无法退出已保存的会话，请检查网络后重试。",
    "ログアウトできません。ネットワークを確認して再試行してください。",
    "로그아웃할 수 없습니다. 네트워크를 확인하고 다시 시도하세요."
  ],
  "Yêu cầu đăng nhập đã hết hạn. Hãy thử lại.": [
    "The sign-in request expired. Try again.",
    "登录请求已过期，请重试。",
    "ログイン要求の有効期限が切れました。再試行してください。",
    "로그인 요청이 만료되었습니다. 다시 시도하세요."
  ],
  "Google chưa cấp quyền giữ phiên. Hãy chọn đồng ý khi đăng nhập.": [
    "Allow Google to save your session when signing in.",
    "登录时请同意 Google 保存会话。",
    "ログイン時にセッションの保存を許可してください。",
    "로그인할 때 Google의 세션 저장을 허용하세요."
  ],
  "Kiểm tra OAuth Client Secret và Authorized redirect URIs trên Google Cloud.": [
    "Check the OAuth client secret and authorized redirect URIs in Google Cloud.",
    "请检查 Google Cloud 中的 OAuth 客户端密钥和授权重定向 URI。",
    "Google Cloud の OAuth クライアントシークレットと承認済みリダイレクト URI を確認してください。",
    "Google Cloud에서 OAuth 클라이언트 보안 비밀과 승인된 리디렉션 URI를 확인하세요."
  ],
  "Google chưa hoàn tất đăng nhập. Hãy thử lại.": [
    "Google sign-in did not finish. Try again.",
    "Google 登录未完成，请重试。",
    "Google ログインが完了しませんでした。再試行してください。",
    "Google 로그인이 완료되지 않았습니다. 다시 시도하세요."
  ],
  "Google không nhận OAuth Client ID. Kiểm tra cấu hình Web application.": [
    "Google rejected the client ID. Check the Web application OAuth configuration.",
    "Google 不接受此客户端 ID，请检查 Web 应用 OAuth 配置。",
    "Google がクライアント ID を拒否しました。ウェブアプリの OAuth 設定を確認してください。",
    "Google이 클라이언트 ID를 거부했습니다. 웹 앱 OAuth 설정을 확인하세요."
  ],
  "Google từ chối cấp quyền. Kiểm tra Test users và xác nhận quyền đọc Drive.": [
    "Access denied. Check Test users and grant Drive read access.",
    "访问被拒绝，请检查测试用户及 Drive 读取权限。",
    "アクセスが拒否されました。テストユーザーとドライブの読み取り権限を確認してください。",
    "접근이 거부되었습니다. 테스트 사용자와 Drive 읽기 권한을 확인하세요."
  ],
  "Phiên chỉnh sửa đã hết hạn. Đóng biểu mẫu rồi bật lại chế độ cập nhật.": [
    "Editing expired. Close this form and enable editing again.",
    "编辑会话已过期，请关闭表单后重新启用更新。",
    "編集セッションが期限切れです。フォームを閉じ、編集を有効にし直してください。",
    "편집 세션이 만료되었습니다. 양식을 닫고 편집을 다시 활성화하세요."
  ],
  "Drive chưa cấp mã lưu. Hãy thử lại.": [
    "Drive did not provide a save ID. Try again.",
    "Drive 未返回保存编号，请重试。",
    "ドライブから保存 ID を取得できません。再試行してください。",
    "Drive에서 저장 ID를 받지 못했습니다. 다시 시도하세요."
  ],
  "Không khởi tạo được đăng nhập Google. Kiểm tra cấu hình OAuth của địa chỉ ứng dụng.": [
    "Google sign-in could not start. Check OAuth settings for the app address.",
    "无法启动 Google 登录，请检查应用地址的 OAuth 设置。",
    "Google ログインを開始できません。アプリのアドレスに対する OAuth 設定を確認してください。",
    "Google 로그인을 시작할 수 없습니다. 앱 주소의 OAuth 설정을 확인하세요."
  ],
  "Chưa bật được cập nhật. Kiểm tra cửa sổ đăng nhập Google.": [
    "Editing could not be enabled. Check the Google sign-in window.",
    "无法启用更新，请检查 Google 登录窗口。",
    "編集を有効にできません。Google ログインウィンドウを確認してください。",
    "편집을 활성화할 수 없습니다. Google 로그인 창을 확인하세요."
  ],
  "Chưa mở được cửa sổ cấp quyền Google.": [
    "Could not open the Google authorization window.",
    "无法打开 Google 授权窗口。",
    "Google の認可ウィンドウを開けません。",
    "Google 승인 창을 열 수 없습니다."
  ],
  "Biểu đồ Gantt": [
    "Gantt chart",
    "甘特图",
    "ガントチャート",
    "간트 차트"
  ],
  "Màn hình ngang": [
    "Landscape",
    "横屏",
    "横向き",
    "가로 화면"
  ],
  "Tùy chọn Gantt": [
    "Gantt options",
    "甘特图设置",
    "ガント設定",
    "간트 옵션"
  ],
  "Bảng công việc": [
    "Task table",
    "任务表",
    "タスク表",
    "작업표"
  ],
  "Độ rộng bảng công việc": [
    "Task table width",
    "任务表宽度",
    "タスク表の幅",
    "작업표 너비"
  ],
  "Trục thời gian Gantt": [
    "Gantt timeline",
    "甘特时间轴",
    "ガント時間軸",
    "간트 시간축"
  ],
  "Tỷ lệ thời gian": [
    "Time scale",
    "时间刻度",
    "時間スケール",
    "시간 단위"
  ],
  "Chia đều hai bên": [
    "Equal split",
    "均分两侧",
    "均等に分割",
    "균등 분할"
  ],
  "Lọc và sắp xếp": [
    "Filter and sort",
    "筛选和排序",
    "絞り込みと並べ替え",
    "필터 및 정렬"
  ],
  "Tìm công việc": [
    "Find tasks",
    "搜索任务",
    "タスクを検索",
    "작업 검색"
  ],
  "Bộ lọc": [
    "Filter",
    "筛选",
    "フィルター",
    "필터"
  ],
  "Tất cả": [
    "All",
    "全部",
    "すべて",
    "전체"
  ],
  "Sắp xếp trong cùng hạng mục": [
    "Sort within work package",
    "分项内排序",
    "工事項目内で並べ替え",
    "공종 내 정렬"
  ],
  "Theo WBS gốc": [
    "Original WBS order",
    "按原始 WBS 顺序",
    "元の WBS 順",
    "원본 WBS 순서"
  ],
  "Ngày bắt đầu": [
    "Start date",
    "开始日期",
    "開始日",
    "시작일"
  ],
  "Ngày kết thúc": [
    "Finish date",
    "结束日期",
    "終了日",
    "종료일"
  ],
  "% Hoàn thành (cao đến thấp)": [
    "Completion (high to low)",
    "完成率（从高到低）",
    "進捗率（降順）",
    "완료율 (높은 순)"
  ],
  "Cấp WBS hiển thị": [
    "Visible WBS levels",
    "显示的 WBS 层级",
    "表示する WBS 階層",
    "표시할 WBS 수준"
  ],
  "Tất cả các cấp": [
    "All levels",
    "所有层级",
    "すべての階層",
    "모든 수준"
  ],
  "Cấp": [
    "Level",
    "层级",
    "階層",
    "수준"
  ],
  "In và chuyển màn hình": [
    "Print and switch view",
    "打印与切换视图",
    "印刷と表示切り替え",
    "인쇄 및 화면 전환"
  ],
  "Hãy xoay ngang điện thoại để xem bảng và Gantt rộng hơn.": [
    "Rotate your phone to see more of the table and chart.",
    "请横屏查看更宽的任务表和甘特图。",
    "端末を横向きにするとタスク表とガントを広く表示できます。",
    "휴대전화를 가로로 돌리면 작업표와 차트를 더 넓게 볼 수 있습니다."
  ]
};
