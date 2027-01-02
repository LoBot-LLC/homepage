import type { Dict } from "./en";

const vi: Dict = {
  nav: {
    products: "Sản phẩm",
    about: "Về công ty",
    policy: "Chính sách",
    blog: "Blog",
    careers: "Tuyển dụng",
    flagship: "Chủ lực",
    productsHint: "Tất cả dự án trong tổ chức GitHub của LoBot",
    moreSoon: "Nhiều sản phẩm khác sắp ra mắt",
    theme: "Giao diện",
    light: "Sáng",
    dark: "Tối",
    system: "Hệ thống",
    language: "Ngôn ngữ",
    settings: "Cài đặt",
    menu: "Menu",
  },
  settings: {
    title: "Cài đặt",
    hint: "Cá nhân hóa trải nghiệm LoBot của bạn",
    language: "Ngôn ngữ",
    languageHint: "Chọn ngôn ngữ cho trang web của công ty",
    theme: "Giao diện",
    themeHint: "Chọn giao diện của công ty",
    interactiveHint: "Di chuyển con trỏ và nhấp vào khung cảnh để tương tác",
    close: "Đóng cài đặt",
    themes: {
      light: "Sáng",
      dark: "Tối",
      system: "Hệ thống",
      cny: "Tết Nguyên Đán Trung Quốc",
      christmas: "Giáng Sinh",
      halloween: "Halloween",
      reunion: "Ngày Thống nhất Việt Nam",
    },
    themeDescriptions: {
      light: "Bề mặt sáng, sắc nét",
      dark: "Đêm xanh ngọc sâu",
      system: "Theo thiết bị của bạn",
      cny: "Đỏ sơn mài, đèn lồng vàng và pháo hoa",
      christmas: "Xanh thông, tuyết rơi và ánh đèn ấm",
      halloween: "Tím đêm, bí ngô và dơi",
      reunion: "Đỏ cờ, sao vàng và lễ hội",
    },
  },
  common: {
    copy: "Sao chép",
    copied: "Đã sao chép!",
    copyEmail: "Sao chép email",
    emailCopied: "Đã sao chép email vào bộ nhớ tạm",
    tryNow: "Dùng thử ngay",
    viewGithub: "Xem trên GitHub",
    learnMore: "Tìm hiểu thêm",
    live: "Đang hoạt động",
    comingSoon: "Sắp ra mắt",
  },
  home: {
    hero: {
      badge: "AI-native · Mã nguồn mở · Dành cho các doanh nghiệp",
      title1: "Quyết định sẵn sàng cho tương lai dành cho",
      title2: "lãnh đạo kinh doanh & logistics",
      subtitle:
        "LoBot LLC xây dựng phần mềm ứng dụng AI, biến các tín hiệu thị trường biến động thành dự báo rõ ràng, có thể hành động — giúp doanh nghiệp tự tin hoạch định cho thập kỷ tới.",
      primary: "Khám phá TecnoIndicator",
      secondary: "Liên hệ",
      stat1: "Dự báo chính xác lên đến 10 năm",
      stat2: "Yếu tố thị trường được phân tích bởi chuyên gia AI",
      stat3: "Mã nguồn mở & dùng thử miễn phí",
    },
    problem: {
      eyebrow: "Vấn đề cốt lõi",
      title: "Các quyết định đang ngày càng mong manh giữa thị trường biến động?",
      subtitle:
        "Nhà quản lý kinh doanh và logistics phải cam kết ngân sách, hợp đồng và tuyến đường trước nhiều năm — nhưng dữ liệu họ cần lại rời rạc, đắt đỏ và lỗi thời.",
      items: [
        { title: "Giá cả biến động cực đoan", desc: "Giá dầu, điện và nước dao động theo địa chính trị, thời tiết và chính sách, phá vỡ ngân sách nhiên liệu, cước vận chuyển và biên lợi nhuận chỉ sau một đêm." },
        { title: "Dữ liệu rời rạc, bị giới hạn", desc: "Dự báo đáng tin cậy nằm sau các gói doanh nghiệp hàng chục nghìn đô và đội ngũ phân tích mà hầu hết công ty không đủ khả năng chi trả." },
        { title: "Công cụ hoạch định thiển cận", desc: "Bảng tính và dashboard thông thường chỉ nhìn lại quá khứ — hiếm khi mô phỏng kịch bản nhiều năm hay giải thích vì sao giá thay đổi." },
        { title: "Quyết định chậm, thiếu liên kết", desc: "Thông tin bị chôn vùi trong báo cáo PDF dài, khiến mua hàng, tài chính và vận hành phối hợp quá muộn và chỉ phản ứng thay vì chủ động." },
      ],
    },
    solution: {
      eyebrow: "Giải pháp thực dụng",
      title: "LoBot mang lại giá trị cho các bên liên quan như thế nào",
      subtitle:
        "Chúng tôi kết hợp dữ liệu thị trường trực tiếp, mô hình dự báo minh bạch và khả năng AI phân tích dữ liệu chính xác mà ai cũng có thể tiếp cận được.",
      items: [
        { title: "Dự báo dài hạn", desc: "Dải kịch bản (lạc quan, trung bình, bi quan) báo cáo số liệu lên đến 10 năm cho các mặt hàng quyết định chi phí vận hành." },
        { title: "Phân tích AI dễ hiểu", desc: "Mỗi dự báo đi kèm các yếu tố chính, chiều hướng và mức độ tác động — không có hộp đen." },
        { title: "Khuyến nghị có thể hành động", desc: "Các chiến lược do chuyên gia AI phân tích biến dự báo thành hành động cụ thể: phòng ngừa rủi ro, thời điểm ký hợp đồng, nguồn cung và tuyến đường." },
        { title: "Dễ tiếp cận & mở", desc: "Miễn phí, mã nguồn mở, đa tiền tệ và theo khu vực — trí tuệ cấp doanh nghiệp, không cầu kỳ." },
      ],
    },
    ecosystem: {
      eyebrow: "Hệ sinh thái phần mềm",
      title: "Hệ sinh thái phần mềm của LoBot",
      subtitle: "Hệ sinh thái mã nguồn mở ngày càng lớn mạnh dành cho nhà quản lý kinh doanh và logistics.",
      products: [
        { name: "TecnoIndicator", tag: "Chủ lực · Phân tích giá năng lượng", desc: "Dự báo thời gian thực được AI dự đoán và phân tích trong 10 năm cho giá dầu, điện và nước toàn cầu, kèm phân tích kịch bản, thông tin khu vực, yếu tố động và khả năng xuất dữ liệu." },
      ],
    },
    ai: {
      eyebrow: "Công cụ AI",
      title: "AI hiện diện trong mọi lớp của hệ sinh thái",
      subtitle:
        "Các công cụ AI thu thập bằng chứng, suy luận và đưa ra khuyến nghị chính xác dựa trên dữ liệu thu thập và phân tích được — trong khi cơ chế dự phòng xác định giúp ổn định nền tảng.",
      features: [
        { title: "Báo giá trực tiếp", desc: "Tác nhân AI tìm kiếm và lấy giá thị trường hiện tại từ nguồn công khai uy tín, sau đó trích xuất dữ liệu có cấu trúc." },
        { title: "Phân tích yếu tố động", desc: "Mô hình chọn ra 8 yếu tố ảnh hưởng giá lớn nhất trên toàn cầu và từng khu vực, đánh giá mức độ và chiều hướng." },
        { title: "AI phân tích chiến lược", desc: "Tối đa 3 khuyến nghị được tạo từ chính các yếu tố người dùng nhìn thấy — hoàn toàn truy xuất được." },
        { title: "Dải dự báo", desc: "Dải dự báo 10 năm có AI hỗ trợ, kết hợp yếu tố cơ bản và tín hiệu trực tiếp, được refresh mỗi đêm." },
      ],
      flowTitle: "Cách hoạt động",
      poweredBy: "Vận hành bởi",
      steps: [
        { title: "Thu thập", desc: "Tìm & trích xuất dữ liệu thị trường" },
        { title: "Chọn lọc", desc: "AI xếp hạng yếu tố quan trọng" },
        { title: "Dự báo", desc: "Dải kịch bản 1–10 năm" },
        { title: "Khuyến nghị", desc: "Chiến lược rõ ràng, có thể hành động" },
      ],
    },
    cta: {
      title: "Sẵn sàng đưa ra quyết định cho tương lai?",
      subtitle: "Dù bạn quản lý doanh nghiệp của bạn, hay chuỗi cung ứng trong doanh nghiệp của bạn, chúng tôi muốn lắng nghe những quyết định bạn đang đối mặt.",
      contact: "Liên hệ",
      hint: "Nhấn vào email để sao chép vào bộ nhớ tạm",
    },
    showcase: {
      badgeTitle: "Mã nguồn mở MIT",
      badgeSub: "Miễn phí · Không cần đăng nhập",
      cardTitle: "TecnoIndicator · Dự báo 10 năm",
      horizon: "Khung 10 năm",
      analysing: "Đang phân tích...",
      insightTag: "8× Yếu tố",
      insightText: "Dự báo giá dầu, điện & nước với dải kịch bản 10 năm và động lực thị trường trực tiếp.",
      row1Title: "Dải kịch bản",
      row1Desc: "Lạc quan, Trung bình & Bi quan trong 1–10 năm",
      row2Title: "Chiến lược AI",
      row2Desc: "Tối đa 3 khuyến nghị hành động sẵn sàng áp dụng",
      nodeOil: "Dầu Brent",
      nodeOilSub: "Dải 10 năm",
      nodePower: "Điện năng",
      nodePowerSub: "kWh toàn cầu",
      nodeWater: "Nước sạch",
      nodeWaterSub: "m³ toàn cầu",
      nodeAi: "Lõi AI",
      nodeAiSub: "8× Yếu tố",
      bannerLead: "Sản phẩm chủ lực:",
      bannerText: "Phân tích giá năng lượng 10 năm theo thời gian thực — mã nguồn mở (MIT)",
    },
  },
  product: {
    chart: {
      avg: "TB",
      min: "Thấp",
      max: "Cao",
      hint: "Đường càng cao, dự báo càng cao.",
    },
    launchVideo: {
      title: "Ra mắt chính thức LoBot TecnoIndicator",
      description:
        "Hãy đón xem video ra mắt chính thức của LoBot TecnoIndicator: sản phẩm làm được gì, ba kịch bản hoạt động ra sao và cách đọc dự báo giá năng lượng 10 năm trong vài giây.",
      label: "Video ra mắt chính thức TecnoIndicator",
    },
    back: "Sản phẩm",
    tagline: "Dự báo thời gian thực 10 năm cho giá dầu, điện & nước toàn cầu.",
    intro:
      "TecnoIndicator là sản phẩm chủ lực của LoBot: ứng dụng web hiện đại tích hợp AI, cung cấp dự báo giá năng lượng với biểu đồ tương tác, phân tích kịch bản và các yếu tố động — giúp nhà quản lý lập ngân sách, phòng ngừa rủi ro và tự tin đưa ra kế hoạch hợp lý.",
    problem: {
      title: "Vấn đề cốt lõi",
      lead: "Năng lượng là một trong những khoản chi lớn nhất và khó đoán nhất với mọi doanh nghiệp vận chuyển hàng hóa hay vận hành cơ sở.",
      items: [
        "Giá nhiên liệu, điện và nước biến động mạnh theo các yếu tố địa chính trị, thời tiết và các chính sách pháp lý khác nhau,...... nhưng ngân sách và hợp đồng phải chốt trước nhiều năm.",
        "Dự báo chuyên nghiệp từ các nhà cung cấp doanh nghiệp tốn hàng nghìn đô mỗi người dùng và cần chuyên viên phân tích.",
        "Các nguồn miễn phí thì rời rạc, thường ngắn hạn (1–2 năm) và hiếm khi giải thích nguyên nhân đằng sau các con số.",
        "Các nhóm cuối cùng dùng bảng tính với giả định cũ, phản ứng với cú sốc giá thay vì lên kế hoạch trước.",
      ],
      tags: ["Biến động", "Chi phí dữ liệu", "Phân mảnh", "Đội ngũ bị động"],
      mapLabel: "Vấn đề cốt lõi",
      mapHint: "Rê chuột lên một nút để thắp sáng nhánh của nó. Nhấp để khóa bản đồ vào nút đó.",
      mapReset: "Đặt lại góc nhìn",
      mapDrag: "Kéo để xoay",
    },
    features: {
      title: "Tính năng chính",
      items: [
        { title: "Công cụ dự báo tương tác", desc: "Thanh trượt 1–10 năm với thẻ dầu Brent, nước toàn cầu và điện toàn cầu." },
        { title: "Ba kịch bản", desc: "Dải trung bình, lạc quan (min) và bi quan (max) trong bảng và biểu đồ tương tác." },
        { title: "Chọn đơn vị tiền tệ", desc: "Xem giá dự báo bằng tiền tệ của quốc gia bạn bất cứ lúc nào." },
        { title: "Yếu tố & động lực chính", desc: "8 yếu tố động với chiều hướng và mức độ tác động, nhấn mạnh theo khung thời gian." },
        { title: "Thông tin khu vực", desc: "Một cú nhấp để xem dữ liệu mọi châu lục — châu Mỹ, châu Âu, châu Á và hơn thế." },
        { title: "Chuyên gia AI đưa ra khuyến nghị", desc: "Tối đa 3 chiến lược do AI tạo, cập nhật khi các yếu tố thay đổi." },
        { title: "Xuất dữ liệu", desc: "Tải biểu đồ PNG và dự báo hoặc báo cáo khu vực dạng CSV hay Markdown." },
        { title: "Minh bạch & dễ tiếp cận", desc: "Hiển thị giả định, chế độ tối, phím tắt, nhãn ARIA và dự phòng an toàn." },
      ],
    },
    better: {
      title: "Vì sao TecnoIndicator vượt trội hơn 95% các ứng dụng trên thị trường",
      lead:
        "Chúng tôi đã khảo sát thị trường phần mềm dự báo năng lượng năm 2026 — từ các bộ giải pháp doanh nghiệp như Wood Mackenzie, S&P Global Commodity Insights, Enverus, PLEXOS đến dashboard chung và mẫu bảng tính. Đây là những điểm TecnoIndicator nổi bật:",
      headers: { capability: "Khả năng", us: "TecnoIndicator", them: "Các công cụ thông thường" },
      rows: [
        { label: "Chi phí bắt đầu", us: "Miễn phí, mã nguồn mở (MIT)", them: "Hợp đồng doanh nghiệp, tính phí theo người dùng" },
        { label: "Tầm dự báo", us: "1–10 năm với dải kịch bản", them: "Chủ yếu ngắn hạn (vài ngày đến 2 năm)" },
        { label: "Phạm vi", us: "Dầu + điện + nước trong một màn hình", them: "Thường chỉ một mặt hàng" },
        { label: "Khả năng giải thích", us: "8 yếu tố do AI phân tích cho mỗi dự báo", them: "Mô hình đóng hoặc báo cáo PDF phức tạp" },
        { label: "Kết quả hành động", us: "Khuyến nghị chiến lược bằng AI", them: "Dữ liệu thô, cần chuyên viên phân tích" },
        { label: "Thời gian tạo giá trị", us: "Vài giây trên trình duyệt, không cần đăng nhập", them: "Onboarding, đào tạo, tích hợp" },
        { label: "Khu vực & tiền tệ", us: "Mọi châu lục, tiền tệ địa phương", them: "Thường bị giới hạn khu vực hoặc chỉ report bằng USD" },
        { label: "Độ tin cậy", us: "Dự phòng xác định, không bao giờ trống", them: "Hỏng khi nguồn dữ liệu gặp sự cố" },
      ],
    },
    audience: {
      title: "Dành cho ai?",
      items: [
        { title: "Quản lý logistics", desc: "Lập kế hoạch ngân sách nhiên liệu, phụ phí cước và hiệu quả tuyến đường trước nhiều năm." },
        { title: "Mua hàng & chuỗi cung ứng", desc: "Chọn thời điểm ký hợp đồng năng lượng và đàm phán dựa trên dải dự báo." },
        { title: "CFO & đội tài chính", desc: "Kiểm tra sức chịu đựng của ngân sách với kịch bản lạc quan và bi quan." },
        { title: "Quản lý vận hành & cơ sở", desc: "Dự đoán chi phí tiền điện, nước và tiền xăng dầu cho các nhà máy, bãi kho và trung tâm dữ liệu." },
        { title: "Tư vấn & phân tích chiến lược", desc: "Dự báo dễ giải thích, cho xuất được kết quả báo cáo cho khách hàng chỉ trong vài phút." },
        { title: "Doanh nghiệp thuộc tất cả các loại", desc: "Tiếp cận phân tích năng lượng cấp doanh nghiệp mà không tốn chi phí doanh nghiệp." },
      ],
    },
    cta: {
      title: "Xem giá năng lượng trong thập kỷ tới",
      subtitle: "Mở app trực tiếp — không cần đăng ký — hoặc khám phá mã nguồn trên GitHub.",
    },
  },
  about: {
    eyebrow: "Về LoBot LLC",
    title: "Thúc đẩy quyết định kinh doanh tốt hơn bằng AI và hệ sinh thái mã nguồn mở",
    subtitle:
      "LoBot LLC là startup AI-native chuyển động nhanh, xây dựng giải pháp logistics và kinh doanh giúp tổ chức ở mọi quy mô chuẩn bị cho tương lai.",
    anthem: {
      title: "Anthem chính thức của LoBot",
      desc: "Sau đây là ca khúc chính thức của công ty LoBot — âm thanh đặc trưng biểu trưng tinh thần đổi mới, sáng tạo và hướng về tương lai.",
    },
    error: "Không thể tải âm thanh",
    playError: "Không thể phát âm thanh",
    mission: {
      title: "Sứ mệnh cốt lõi",
      items: [
        { title: "Trao quyền KIỂM SOÁT cho doanh nghiệp", desc: "Giải pháp logistics và năng suất mạnh mẽ giúp doanh nghiệp nhỏ, vừa và lớn ra quyết định tốt hơn." },
        { title: "Đổi mới sáng tạo cùng AI", desc: "Tăng tốc sản phẩm bằng công cụ AI tiên tiến trên nền tảng mã nguồn mở đã được kiểm chứng." },
        { title: "Mã nguồn mở làm trung tâm", desc: "Thúc đẩy đổi mới, minh bạch và hợp tác — đóng góp ngược lại cho hệ sinh thái." },
        { title: "Mở rộng khả năng cho mọi doanh nghiệp", desc: "Kiến trúc thiết kế cho tăng trưởng, độ tin cậy và dễ bảo trì, từ startup đến tập đoàn." },
      ],
    },
    deliver: {
      title: "Giá trị LoBot mang lại",
      items: [
        "Công cụ tối ưu logistics cho theo dõi và ra quyết định thời gian thực",
        "Giải pháp năng suất tích hợp với quy trình hiện có",
        "Tính năng AI tự động hóa tác vụ lặp lại và cung cấp thông tin thông minh",
        "Cách tiếp cận mã nguồn mở với quy trình phát triển minh bạch",
        "Kiến trúc mở rộng được, phát triển cùng tổ chức của bạn",
      ],
    },
    stack: { title: "Công nghệ sử dụng", subtitle: "Công nghệ web hiện đại và framework mã nguồn mở đã được kiểm chứng." },
    milestones: {
      title: "Hành trình chông gai của LoBot",
      items: [
        { date: "Th9 2026", title: "TecnoIndicator ra đời", desc: "Ứng dụng dự báo giá năng lượng chủ lực được phát hành dưới mã nguồn mở." },
        { date: "Th10 2026", title: "Thành lập LoBot LLC", desc: "LoBot LLC được chính thức thành lập." },
        { date: "Th11 2026", title: "LoBot đạt hơn 500 commit và hơn 100 pull request (PR)", desc: "Đây là bước khởi đầu tốt đẹp cho tất cả các kỹ sư LoBot đang phát triển sản phẩm của công ty." },
        { date: "Th12 2026", title: "LoBot TecnoIndicator v1.0 ra mắt và được khôi phục hoàn toàn", desc: "Phiên bản 1.0 chính thức ra mắt. Sau sự cố hạ tầng Vercel, toàn bộ dịch vụ hoạt động trở lại." },
        { date: "Th12 2026 – Nay", title: "Cải tiến liên tục", desc: "LoBot liên tục cải tiến TecnoIndicator và xây dựng các công cụ hữu ích tương tự cho nhà quản lý kinh doanh và logistics." },
      ],
    },
    community: {
      title: "Cộng đồng mã nguồn mở của LoBot",
      subtitle: "Số liệu trực tiếp từ tổ chức LoBot-LLC trên GitHub.",
      developers: "Nhà phát triển (ước tính)",
      developersNote: "developer + AI agents",
      humans: "Người đóng góp",
      agents: "AI Agents & Bots",
      contributions: "Lượt đóng góp",
      contributionsNote: "commit trên các repo",
      pulls: "Pull request",
      forks: "Fork",
      source: "Nguồn: GitHub API — cập nhật mỗi giờ.",
      mostActiveDeveloper: "Nhà phát triển Năng động nhất",
      mostActiveProject: "Dự án hoạt động nhiều nhất",
    },
    culture: {
      title: "Văn hóa làm việc",
      items: [
        { title: "Thích ứng nhanh", desc: "Tung ra các bản cập nhật nhỏ, thường xuyên và luôn học hỏi từ khách hàng." },
        { title: "AI-native", desc: "Các AI agent làm co-developer hữu ích, cùng viết và kiểm tra mã nguồn." },
        { title: "Lấy con người làm trung tâm", desc: "Công nghệ phục vụ các decision maker đưa ra quyết định đang gặp khó khăn." },
        { title: "Minh bạch", desc: "Mã nguồn mở, lộ trình mở và giao tiếp trung thực." },
        { title: "Gần gũi, thân thiện với người dùng", desc: "Cộng đồng LoBot luôn gần gũi với người dùng — mỗi phản hồi định hình mỗi bản phát hành mới cho các sản phẩm LoBot." },
        { title: "Cộng đồng quốc tế đông đảo", desc: "Đội ngũ và cộng đồng phân tán ở nhiều ngôn ngữ và quốc gia khác nhau." },
        { title: "Luôn sáng tạo, không ngừng đổi mới", desc: "Chất vấn lối mòn và mạnh dạn thử nghiệm để tìm ra giải pháp tốt hơn." },
      ],
    },
  },
  blog: {
    eyebrow: "Blog",
    title: "Tin tức, câu chuyện & cập nhật sản phẩm",
    subtitle: "Theo dõi hành trình của LoBot LLC và các công cụ chúng tôi xây dựng.",
    readMore: "Đọc bài viết",
    back: "Quay lại blog",
    by: "Bởi",
    minRead: "phút đọc",
    empty: "Chưa có bài viết — hãy quay lại sau.",
    notFound: "Không tìm thấy bài viết",
    tryTecnoIndicator: "Dùng thử TecnoIndicator",
    applyNow: "Ứng tuyển ngay!",
    references: "Tài liệu tham khảo",
  },
  careers: {
    eyebrow: "Tuyển dụng tại LoBot",
    title: "Xây dựng công cụ giúp thế giới hoạch định tương lai",
    message:
      "Chúng tôi là đội ngũ nhỏ, đầy tham vọng và AI-native với sứ mệnh đưa trí tuệ ra quyết định cấp doanh nghiệp đến với mọi người. Nếu bạn có niềm đam mê tạo ra sản phẩm ý nghĩa, làm chủ kết quả và hợp tác cùng với cả con người lẫn AI, đây sẽ là nơi phù hợp nhất dành cho bạn!",
    believe: {
      title: "Chúng tôi tin vào",
      items: [
        { title: "Niềm tin là ưu tiên hàng đầu", desc: "Với người dùng, cộng đồng và đồng nghiệp — niềm tin được xây dựng mỗi ngày." },
        { title: "Chất lượng hơn số lượng", desc: "Chúng tôi luôn đo lường các tác động ảnh hưởng đến quá trình hoạt động của chúng tôi." },
        { title: "Công nghệ phải phục vụ mọi người", desc: "Xây dựng công cụ dễ tiếp cận, tạo sân chơi bình đẳng." },
        { title: "Trách nhiệm", desc: "Chúng tôi chịu trách nhiệm về quyết định, sai lầm và thành công của mình." },
        { title: "Nói KHÔNG với hành vi độc quyền", desc: "Cạnh tranh công bằng, luôn mở và không bao giờ khóa chân người dùng." },
        { title: "Hợp tác giữa con người & AI", desc: "Kết quả tốt nhất đến từ con người và AI cùng làm việc." },
      ],
    },
    operate: {
      title: "Cách chúng tôi vận hành",
      items: [
        { title: "Linh hoạt", desc: "Làm việc từ xa, bất đồng bộ và theo khung giờ hiệu quả nhất của bạn." },
        { title: "Minh bạch", desc: "Thông tin mở, quyết định mở và ưu tiên rõ ràng." },
        { title: "Thần tốc", desc: "Chu kỳ ngắn từ ý tưởng đến sản phẩm, nhờ công cụ AI." },
        { title: "Lạc quan", desc: "Tiếp cận các vấn đề phức tạp với niềm tin rằng chúng có thể giải quyết được vấn đề." },
        { title: "Làm chủ tích cực", desc: "Mọi người đều được trao quyền chủ động và theo đuổi mục tiêu đến cùng." },
      ],
    },
    roles: {
      title: "Vị trí ứng tuyển",
      subtitle: "Tất cả vị trí đều mở cho ứng viên quốc tế.",
      apply: "Ứng tuyển",
      chooseOne: "Chọn một hướng:",
      chooseLevel: "Chọn cấp bậc:",
      items: [
        { dept: "Tecnology", title: "Kỹ sư phần mềm", desc: "Xây dựng và mở rộng sản phẩm Next.js / TypeScript / Bun cùng với các công cụ AI.", tracks: ["Full-stack", "Backend", "Front-end"], levels: ["Junior", "Senior"] },
        { dept: "Tecnology", title: "Kỹ sư DevOps", desc: "Quản lý cơ sở hạ tầng quan trọng để duy trì hoạt động - với các công cụ như Vercel và Supabase.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "Operations", title: "Điều phối viên Nhân sự (HR)", desc: "Định hình tuyển dụng, onboarding và văn hóa lấy con người làm trung tâm.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "Operations", title: "Điều phối viên Quan hệ đối ngoại (ER)", desc: "Tổ chức và điều phối các sự kiện chung cho công ty hoặc với bên ngoài, và đàm phán các điều khoản với họ.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "Market Research", title: "Chuyên viên Nghiên cứu thị trường", desc: "Nghiên cứu thị trường năng lượng, logistics và doanh nghiệp để định hướng sản phẩm.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "MarCom", title: "Content Manager", desc: "Quảng bá hình ảnh của LoBot qua blog, mạng xã hội, tài liệu và các hình thức khác.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "MarCom", title: "Thiết kế đồ họa", desc: "Tạo nên bản sắc muôn màu của LoBot trên sản phẩm, website, mạng xã hội và các kênh truyền thông khác của LoBot.", tracks: [], levels: ["Junior", "Senior"] },
      ],
      type: "Từ xa / Kết hợp",
    },
    hiring: {
      title: "Quy trình tuyển dụng",
      steps: [
        { title: "Gửi CV cho chúng tôi", desc: "Gửi một email lịch sự đến địa chỉ email của công ty kèm CV. CV của bạn cần có bằng chứng công việc cụ thể — dự án, repository, portfolio, ấn phẩm hoặc sản phẩm đã ra mắt, và đồng thời giải thích tại sao bạn thực sự muốn gia nhập LoBot LLC." },
        { title: "Gặp Ban điều hành", desc: "Khi nhận được thông báo trúng tuyển, bạn sẽ gặp trực tiếp Ban điều hành (EBs), trực tuyến hoặc trực tiếp. Vui lòng email cho chúng tôi hình thức phỏng vấn bạn chọn để EBs chuẩn bị." },
      ],
    },
    cta: {
      title: "Ứng tuyển ngay!",
      subtitle: "Gửi CV (kèm bằng chứng công việc) đến địa chỉ bên dưới. Ghi rõ vị trí ứng tuyển của bạn trong tiêu đề email.",
      button: "Gửi CV qua email",
    },
  },
  policy: {
    eyebrow: "Chính sách công ty",
    title: "Chính sách rõ ràng cho tất cả nhân viên ở LoBot",
    subtitle:
      "Các quy định này giữ cho nơi làm việc tôn trọng, an toàn và vui vẻ — đồng thời giúp quy trình tuyển dụng minh bạch với mọi ứng viên.",
    employees: {
      title: "Dành cho tất cả các nhân viên nội bộ",
      subtitle: "Sau đây là một số quy định mọi thành viên đều phải tuân thủ:",
      items: [
        { title: "Tôn trọng tất cả mọi người", desc: "Đối xử tôn trọng với mọi người bất kể xuất thân, danh tính hay vai trò." },
        { title: "Hoàn thành công việc đúng hạn", desc: "Hoàn thành nhiệm vụ được giao đúng hạn và tham dự các sự kiện của công ty, cả trực tuyến lẫn trực tiếp." },
        { title: "Cấm hút thuốc, vape hay chất cấm", desc: "NGHIÊM CẤM hút thuốc, vape hay sử dụng các loại chất cấm khi làm việc hay tại sự kiện công ty." },
        { title: "Cấm sử dụng vũ khí hay bạo lực", desc: "NGHIÊM CẤM mang vũ khí hay chất nổ đến nơi làm việc, và không được sử dùng bạo lực với bất kỳ ai." },
        { title: "Cấm hack", desc: "NGHIÊM CẤM hack các dịch vụ của công ty hay thông tin cá nhân của bất kỳ ai." },
        { title: "Cấm rò rỉ thông tin mật", desc: "NGHIÊM CẤM rò rỉ thông tin đăng nhập mật, bí mật hay quyền truy cập nội bộ cho bất kỳ ai ngoài công ty." },
        { title: "Luôn vui vẻ", desc: "Luôn giữ tinh thần tích cực và góp phần giúp LoBot trở thành nơi làm việc tuyệt vời." },
      ],
    },
    applicants: {
      title:
        "Dành cho ứng viên mới",
      subtitle:
        "Chọn vị trí bạn muốn. Mọi yêu cầu được tách riêng và lập bản đồ để không điều gì bị thất lạc trong một đoạn văn.",
      pickLabel:
        "Vị trí đang tuyển",
      pickHint:
        "Chọn một vị trí để xem yêu cầu.",
      mapTitle:
        "Bản đồ yêu cầu",
      mapHint:
        "Bốn nhánh là bốn điều chúng tôi kiểm tra: CV của bạn, quy định chung, bằng chứng cho vị trí này và các bước tiếp theo.",
      centerLabel:
        "Bạn đang ứng tuyển",
      timelineTitle:
        "Lộ trình ứng tuyển",
      cvLabel:
        "CV cần có",
      coreLabel:
        "Mọi ứng viên",
      roleLabel:
        "Vị trí này",
      processLabel:
        "Điều gì xảy ra tiếp theo",
      applyCta:
        "Ứng tuyển vị trí này",
      cv: [
        "Một CV dạng PDF, có họ tên đầy đủ và email bạn thực sự đọc.",
        "Tên vị trí ứng tuyển ở tiêu đề email.",
        "Liên kết còn hoạt động: kho mã, bản triển khai, hồ sơ năng lực, bài viết.",
        "Một đoạn ngắn vì sao chọn LoBot, bằng lời của bạn.",
      ],
      core: [
        "Lịch sự trong mọi email và mọi buổi phỏng vấn.",
        "Mỗi email chỉ ứng tuyển một vị trí.",
        "Chỉ gửi những gì bạn chứng minh được — chúng tôi mở từng liên kết.",
      ],
      steps: [
        { label: "Vòng 01", title: "Gửi CV", desc: "Gửi CV tới email công ty với tên vị trí ở tiêu đề." },
        { label: "Xem xét", title: "Vòng một", desc: "Chúng tôi mở từng liên kết và kiểm tra bằng chứng công việc mà vị trí yêu cầu." },
        { label: "Vòng 02", title: "Ban Điều hành", desc: "Chọn phỏng vấn trực tuyến hoặc trực tiếp; trực tiếp diễn ra tại quán cà phê hoặc nhà hàng do chúng tôi chọn." },
        { label: "Kết quả", title: "Trả lời cuối", desc: "Chúng tôi gửi kết quả cả hai vòng qua email. Vòng một thường phản hồi trong một tuần." },
      ],
      roles: [
        {
          dept: "Technology",
          title: "Software Engineer",
          icon: "code",
          items: [
            "Đường dẫn kho mã có ít nhất một dự án thật.",
            "Triển khai hơn một nửa số dự án desktop, web hoặc di động thành sản phẩm dùng được.",
            "Sản phẩm cuối: .exe cho Windows kèm .flatpak cho Linux, một URL web đã triển khai, hoặc .apk cho Android.",
            "Dự án ngoài ba loại đó cần tài liệu cài đặt, triển khai và sử dụng rõ ràng, có thể lần theo.",
            "Kho mã API, MCP và các giao thức khác được miễn yêu cầu sản phẩm cuối.",
          ],
        },
        {
          dept: "Technology",
          title: "DevOps Engineer",
          icon: "pipeline",
          items: [
            "Cùng quy định kho mã như kỹ thuật: ít nhất một dự án có thể triển khai.",
            "Cho thấy một pipeline, lần triển khai hoặc sự cố mà chính bạn giữ cho chạy.",
            "Nêu các nhà cung cấp bạn từng vận hành: Vercel, Supabase, Cloudflare hoặc VPS bất kỳ.",
            "Ghi lại cách tái lập, vì chúng tôi sẽ thử.",
          ],
        },
        {
          dept: "Operations",
          title: "HR Specialist",
          icon: "users",
          items: [
            "Hai tổ chức bạn từng làm việc cùng, kèm hình ảnh.",
            "Vai trò của bạn ở mỗi nơi: tuyển dụng, hội nhập hoặc văn hoá.",
            "Một kết quả đo được, ví dụ thời gian tuyển dụng hoặc tỷ lệ giữ chân năm đầu.",
          ],
        },
        {
          dept: "Operations",
          title: "External Relations Coordinator",
          icon: "link",
          items: [
            "Hai tổ chức bạn từng làm việc cùng, kèm hình ảnh.",
            "Một sự kiện hoặc quan hệ đối tác bạn tổ chức từ đầu đến cuối.",
            "Một cuộc đàm phán bạn dẫn dắt và kết quả ra sao.",
          ],
        },
        {
          dept: "Market Research",
          title: "Market Research Analyst",
          icon: "search",
          items: [
            "Hai khu vực hoặc nền tảng bạn đã nghiên cứu.",
            "Điều bạn học được ở mỗi nơi, một đoạn cho mỗi nghiên cứu.",
            "Một kho mã chứa dữ liệu: CSV hoặc Markdown, kèm định dạng khác bạn đã dùng.",
          ],
        },
        {
          dept: "MarCom",
          title: "Content Manager",
          icon: "pen",
          items: [
            "Hai dự án nội dung bạn đã tạo, kèm URL.",
            "Chúng chạy trên kênh nào và tạo ra kết quả gì.",
            "Một mẫu do chính bạn viết, không qua biên tập.",
          ],
        },
        {
          dept: "MarCom",
          title: "Graphic Designer",
          icon: "layers",
          items: [
            "Một dự án thiết kế, ở bất kỳ định dạng nào.",
            "Brief bạn đã trả lời và ràng buộc định hình nó.",
            "Tệp hoặc liên kết mở được mà không cần tài khoản.",
          ],
        },
      ],
    },
  },
  footer: {
    description:
      "LoBot LLC là startup AI-native Việt Nam tạo ra các giải pháp kinh doanh đột phá giúp các doanh nghiệp lớn đưa ra quyết định chiến lược sẵn sàng cho tương lai.",
    resources: "Tài nguyên",
    blogs: "Blog",
    company: "Công ty",
    about: "Giới thiệu",
    policy: "Chính sách",
    careers: "Tuyển dụng",
    rights: "LoBot, LLC - Bảo lưu mọi quyền",
    updated: "Cập nhật lần cuối:",
  },
  world: {
    label: "Bộ máy 3D",
    auto: "Tự động",
    full: "Đầy đủ",
    static: "Tĩnh",
    webgl: "WebGL",
    lite: "WebGL nhẹ",
    dom: "Chỉ CSS",
  },
};

export default vi;
