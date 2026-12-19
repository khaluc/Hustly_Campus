# HUSTLY CAMPUS

**[Mở prototype](https://hustly-campus.vercel.app/) · [Thử lập kế hoạch](https://hustly-campus.vercel.app/try) · [Tìm cuộc thi](https://hustly-campus.vercel.app/competitions) · [Tìm đồng đội](https://hustly-campus.vercel.app/match)**

Hustly Campus giúp CLB lập kế hoạch, tìm nguồn lực và mở đăng ký sự kiện. Sinh viên có thể nhận vé, tìm đồng đội và lưu minh chứng sau khi tham dự. Đây là prototype Track 02 – Expand cho HACK@HUSTLY 2026.

<p align="center">
  <a href="docs/hack-at-hustly-2026.png">
    <img src="docs/hack-at-hustly-2026.png" width="620" alt="HACK@HUSTLY 2026 · Hustly Campus dùng AI để kết nối CLB, nhà trường, mentor và nhà tài trợ">
  </a>
</p>

## Dùng thử trong trình duyệt

Không cần tài khoản hay mật khẩu. Dùng thông tin giả lập khi thử.

1. Chọn **Tổ chức cùng Hustly → Dùng ví dụ → Tạo kế hoạch và poster**. Xem phần đối tác và dự toán, sửa nội dung, duyệt và công bố.
2. Trong **Quảng bá**, mở liên kết đăng ký. Chọn **Đăng ký với vai sinh viên**, điền hồ sơ mẫu rồi xác nhận để nhận vé.
3. Dùng **Chuyển vai demo** ở chân trang để quay lại **CLB / BTC → Quản lý** và điểm danh. Chuyển về sinh viên để xem minh chứng và thử **Tìm đội**.

Khi chạy không có cơ sở dữ liệu, hãy thực hiện các bước trên cùng trình duyệt. Không có email hay giao dịch tài trợ thật. Muốn làm lại, chọn **Chuyển vai demo → Vai khác và đặt lại demo → Đặt lại demo**.

## Chạy từ GitHub

Dùng Node.js 24 và npm 11. Chạy các lệnh sau rồi mở [localhost:3000](http://localhost:3000).

```sh
git clone https://github.com/khaluc/Hustly_Campus.git
cd Hustly_Campus
npm ci
npm run dev
```

Không bắt buộc tạo tệp môi trường. Để bật AI hoặc đồng bộ vé, sao chép `.env.example` thành `.env.local` và điền cấu hình máy chủ của bạn. Khi thiếu khóa hoặc AI không trả về kết quả hợp lệ, giao diện ghi rõ chế độ mô phỏng. Xem [Implementation Status](#implementation-status) để cấu hình PostgreSQL, chạy migration và kiểm thử.

Các mục 1–13 trình bày đặc tả sản phẩm. [Implementation Status](#implementation-status) mô tả bản hiện tại và giới hạn của demo.

---

> Mở cánh cửa cơ hội từ từng giảng đường. Build. Grow. Reach.

**HACK@HUSTLY 2026 — Track 02: Expand | Đội Cá voi xanh**

Đặc tả sản phẩm, UI/UX, kiến trúc AI và yêu cầu triển khai prototype. Đây là đề xuất độc lập, không phải tính năng đã được HustlySpace công bố.

## 1. Bối cảnh và mục tiêu

HustlySpace giúp người trẻ tìm cuộc thi, đồng đội và hỗ trợ BTC vận hành cuộc thi. Founder chia sẻ mục tiêu dài hạn là giúp người trẻ Việt Nam, xa hơn là Đông Nam Á, build, grow and reach our fullest potential. Cuộc thi chỉ là điểm bắt đầu. Hai ưu tiên hiện tại là host full flow cuộc thi và xây dựng profile thí sinh; bước tiếp theo là acquire user, meaningful features và kỳ vọng 10K MRR (chưa xác nhận đơn vị tiền tệ).

Ảnh giao diện HustlySpace do đội cung cấp cho thấy 217 cuộc thi, trong đó 15 đang mở, 2 sắp diễn ra, 35 đang diễn ra và 165 đã kết thúc. Đây là ảnh chụp tại một thời điểm, không phải dữ liệu live. Một số thẻ có tên giống dữ liệu thử nghiệm và ảnh lỗi; không đủ căn cứ kết luận nguyên nhân. Giao diện có Trang chủ, Dự án, Hoạt động, Đăng cuộc thi, Tạo dự án, bộ lọc, danh sách thịnh hành và deadline. Có chức năng gửi link cuộc thi còn thiếu. Campus phải bổ sung giá trị, không làm lại toàn bộ website.

**Giả thuyết vấn đề:** nhiều sinh viên chưa biết HustlySpace hoặc chưa sẵn sàng thi; họ khám phá cơ hội qua CLB, giảng viên, bạn bè và fanpage. Cần kiểm chứng bằng phỏng vấn sinh viên, CLB và BTC, không trình bày như kết quả khảo sát đã có.

**Giải pháp:** mạng lưới tăng trưởng qua trường đại học, CLB, workshop, mentor và hoạt động thực chiến. Đưa HustlySpace đến nơi sinh viên đang sinh hoạt; chuyển người tham dự thành builder, thành viên đội và người dùng quay lại. Không biến sản phẩm thành LMS hay mạng xã hội chung chung.

## 2. Định vị và vòng lặp giá trị

Discover → Connect → Learn → Build → Grow → Give back.

CLB tạo workshop → chia sẻ link/QR ra fanpage, nhóm trường → sinh viên xem công khai → đăng ký nhanh → tham dự/check-in → nhận gợi ý cơ hội và mentor → ghép đội → tham gia cuộc thi hoặc dự án → thêm minh chứng vào profile → chia sẻ thành tích/mời bạn → cựu thí sinh trở thành mentor hoặc thành viên BTC → tạo hoạt động mới.

Hustly Campus bổ sung nguồn người dùng cho core HustlySpace và tận dụng profile, dự án, ghép đội, dashboard BTC. Cuộc thi có thể được tổ chức nội bộ hoặc dẫn tới trang đăng ký chính thức bên ngoài. Không giả định có API riêng tư của HustlySpace.

## 3. Art direction — Nón lá, mở ra cơ hội

### 3.1 Ý tưởng nhận diện

Nón lá Việt Nam là hình ảnh trung tâm: một mái che mở tạo không gian để người trẻ cùng học và xây dựng. Các nan nón tỏa ra biểu thị các trường, CLB, mentor và cơ hội; giao điểm biểu thị HustlySpace. Lấy cảm hứng từ hình quạt/nan trong logo HustlySpace ở ảnh tham chiếu nhưng thiết kế mới, không vẽ lại logo chính thức. Wordmark prototype: `hustly campus` chữ thường; ghi rõ concept không chính thức ở footer.

Tạo SVG riêng: hình nón nghiêng ba phần tư, đỉnh lệch nhẹ, vành elip mở, 7–9 nan mềm, nét thanh có độ dày nhất quán. Phiên bản icon 24px phải đọc được, phiên bản hero lớn có thể thêm đường quỹ đạo và điểm sáng biểu thị node kết nối. Không dùng nón lá clipart, ảnh stock làm hero, họa tiết dân gian dày đặc, quốc kỳ làm nền hoặc biểu tượng blockchain. Logo chính thức nếu được cấp phép thì giữ nguyên và đặt cạnh nhãn Campus; không thay thế nhận diện gốc.

### 3.2 Hệ thống thị giác

Phong cách: editorial technology × Vietnamese contemporary × campus community. Tinh tế, trẻ, có khoảng thở, không giống admin template hoặc landing page hackathon đơn lẻ. Một điểm nhấn lớn, phần còn lại tối giản.

| Token | Giá trị |
|---|---|
| Background | #0B111B |
| Surface | #111B29 |
| Elevated | #182638 |
| Text | #F5F7FA |
| Muted | #A9B8CB |
| Brand blue | #356DE0 |
| Accent mint | #72DCC2 |
| Warm straw | #EBCB91 |
| Border | #29394D |
| Danger | #FF8585 |

Màu xanh biển liên hệ giao diện gốc; mint dành cho hành động chính, vàng rơm dùng tiết chế cho nan nón. Kiểm tra contrast WCAG AA, không dùng màu làm tín hiệu duy nhất. Font Be Vietnam Pro hoặc Inter có fallback tiếng Việt. Heading 48–64 desktop, 34–40 mobile; body 15–17; line height 1.5; grid 12 cột, max width 1320px, spacing 4/8/12/16/24/32/48/64; radius 12–18px. Không lạm dụng gradient, glassmorphism, glow, card lồng nhau. Tôn trọng reduced-motion.

### 3.3 Landing công khai `/`

Header: logo concept, Khám phá, Campus, Workshop, Mentor, Dự án; nút Đăng nhập và Tham gia miễn phí. Mobile dùng menu thu gọn. Hero chia 55/45: bên trái headline “Từ giảng đường, vươn ra thế giới.”, subtitle giải thích giá trị, CTA “Tìm campus của bạn”, secondary “Tổ chức cùng Hustly”; bên phải SVG nón lá với các node Campus, Mentor, Workshop, Team, Project. Không đặt thông tin quan trọng bên trong đồ họa trang trí.

Dưới hero: thanh tìm trường/ngành/sở thích; dải cơ hội sắp diễn ra; Campus nổi bật; hành trình từ workshop tới dự án dạng timeline; mentor; câu chuyện builder có nhãn minh họa; khu vực đối tác/BTC; FAQ và footer. Không bịa logo đối tác, testimonial, số lượng người thật. Cho phép đọc chi tiết công khai trước khi đăng nhập.

### 3.4 App shell

Giữ cấu trúc quen thuộc của HustlySpace: Trang chủ/Khám phá, Dự án, Hoạt động, thêm Campus. Campus là tab mở rộng, không loại bỏ chức năng core. Desktop sidebar hoặc thanh điều hướng phụ theo ngữ cảnh, mobile bottom nav tối đa 5 mục. Header tìm kiếm, thông báo, avatar, chuyển vai demo. CTA nhất quán, breadcrumb trong trang chi tiết, bộ lọc dạng chip hoặc drawer trên mobile.

## 4. Vai trò, quyền và luồng chính

| Vai trò | Quyền và giá trị |
|---|---|
| Khách | Xem campus, workshop, mentor, cơ hội công khai; không phải đăng nhập để đọc |
| Sinh viên | Onboarding, đăng ký, check-in, lưu cơ hội, yêu cầu mentor, tìm đội, profile, mời bạn |
| CLB/BTC | Tạo hoạt động, duyệt AI draft, xuất link/QR, quản lý đăng ký/check-in, báo cáo nguồn user |
| Mentor | Hồ sơ chuyên môn, lịch rảnh, nhận/từ chối yêu cầu, phản hồi buổi cố vấn |
| Nhà trường | Quản lý campus và CLB được xác minh, xem thống kê tổng hợp |
| Doanh nghiệp/nhà tài trợ | Đề xuất workshop, tài nguyên, tài trợ, bài toán thực tế; báo cáo tác động tổng hợp |
| Admin | Duyệt tổ chức, sự kiện, báo cáo vi phạm, kiểm soát dữ liệu demo |

Không cho nhà tài trợ xem thông tin liên hệ cá nhân của sinh viên nếu chưa được phép. Mentor và CLB có trạng thái xác minh rõ. Không dùng referral để spam hoặc thưởng cho tài khoản ảo.

## 5. Đặc tả màn hình

| Route | Màn hình | Hành động bắt buộc |
|---|---|---|
| `/` | Landing | Tìm campus, khám phá workshop, CTA đối tác |
| `/campus` | Campus explorer | Tìm trường, lọc thành phố/ngành, xem chi tiết |
| `/campus/[id]` | Campus Hub | Tham gia campus, xem CLB, sự kiện, mentor, dự án |
| `/events` | Workshop & cơ hội | Lọc loại, online/offline, thời gian, miễn phí, trạng thái |
| `/events/[id]` | Chi tiết | Xem lịch trình, yêu cầu, nguồn, BTC; đăng ký hoặc mở link ngoài |
| `/onboarding` | Hồ sơ nhanh | Chọn trường, ngành, kỹ năng, mục tiêu, lịch rảnh; có thể bỏ qua thông tin tùy chọn |
| `/me` | Student dashboard | Lịch hoạt động, vé/check-in demo, cơ hội tiếp theo, minh chứng profile |
| `/mentors` | Mentor directory | Lọc chuyên môn, xem lịch, gửi yêu cầu, trạng thái xác nhận |
| `/teams` | Tìm đội | Xem kỹ năng thiếu, gửi yêu cầu tham gia, chấp nhận/từ chối |
| `/organizer` | BTC dashboard | Sự kiện, đăng ký, check-in, referral analytics |
| `/organizer/new` | AI Event Studio | Nhập brief, tạo bản nháp, sửa, duyệt, công bố demo |
| `/partners` | Đối tác | Xem gói dịch vụ, gửi nhu cầu hợp tác demo |

### Campus Hub

Hero riêng của trường với tên, địa phương, trạng thái xác minh, nút tham gia. Tab Tổng quan / CLB / Workshop / Mentor / Dự án. Thống kê chỉ dùng dữ liệu demo có nhãn. Ưu tiên hoạt động sắp diễn ra và gợi ý phù hợp hơn bảng thành tích. CLB có trang giới thiệu và hoạt động của mình.

### Workshop detail

Tiêu đề, chủ đề, trình độ, thời gian GMT+7, địa điểm/online, số chỗ, BTC, mentor, mục tiêu học tập, agenda, điều kiện tham gia, link nguồn. CTA sticky mobile. Đăng ký thành công hiển thị vé demo, thêm lịch bằng file ICS nếu triển khai, hủy đăng ký và gợi ý mời bạn. Sự kiện ngoài mở link chính thức, không ghi nhận đã đăng ký thành công nếu chỉ click.

### Student dashboard

Khối “Bước tiếp theo của bạn” giải thích lý do đề xuất workshop/mentor/cuộc thi. Lịch, hoạt động đã đăng ký, dự án và profile progress dựa trên thông tin người dùng đã hoàn thiện, không tự gán điểm năng lực. Sau check-in có mini challenge và minh chứng tham dự do BTC xác nhận.

### Organizer Event Studio

Form: mục tiêu, trường/CLB, chủ đề, đối tượng, trình độ, hình thức, thời lượng, thời gian, sức chứa, ngân sách tùy chọn. AI sinh JSON bản nháp gồm title, summary, agenda, prerequisites, learning outcomes, mentor criteria, promotional copy, next opportunities. Cho sửa mọi trường, preview, duyệt và publish. Tạo slug, link referral theo CLB, QR thật dẫn về URL demo, danh sách đăng ký, check-in, số người mới và tỷ lệ chuyển đổi. Không gửi email hoặc đăng mạng xã hội thật trong prototype.

## 6. AI: năng lực và giới hạn

| Module | Input → Output | Ưu tiên |
|---|---|---|
| AI Event Planner | Brief BTC → agenda, mục tiêu, nội dung truyền thông có cấu trúc | P0 |
| Opportunity Matcher | Mục tiêu, ngành, kỹ năng, thời gian + catalog → top 3 cơ hội có lý do | P0 |
| Mentor Matcher | Nhu cầu, chuyên môn, lịch rảnh → mentor có thể phù hợp | P1 |
| Campus Intelligence | Thống kê tổng hợp → chủ đề workshop tiềm năng | P1 |
| Growth Analytics | Event logs → funnel và nguồn chuyển đổi, không cần LLM để đếm | P0 |

Dùng lọc cứng về deadline, điều kiện, lịch rảnh trước khi xếp hạng bằng embedding hoặc LLM. RAG chỉ truy xuất catalog và thể lệ có nguồn; trường thiếu thông tin ghi “chưa xác minh”. Không để AI bịa mentor, đối tác, ngày giờ, giải thưởng. LLM output validate bằng Zod; có timeout, retry giới hạn, fallback deterministic với nhãn “chế độ mô phỏng”. Không gọi AI từ client bằng secret. Người dùng được quyền sửa profile, từ chối đề xuất. Không dùng AI quyết định ai được tuyển, chấm giải hoặc xác định tính cách.

## 7. Kịch bản demo bắt buộc (end-to-end)

1. Chuyển vai BTC, nhập brief workshop “AI từ con số 0” dành cho sinh viên chưa thi hackathon.
2. AI tạo agenda, mục tiêu và nội dung truyền thông; BTC sửa rồi publish.
3. Tạo link/QR của một CLB, mở trang công khai từ link đó.
4. Chuyển vai sinh viên mới, chọn trường và mục tiêu AI, đăng ký workshop.
5. BTC thấy lượt đăng ký và check-in demo; sinh viên nhận minh chứng tham dự.
6. AI đề xuất workshop tiếp theo, mentor, cuộc thi hoặc dự án phù hợp kèm lý do; sinh viên gửi yêu cầu mentor/đội.
7. Sinh viên mời bạn bằng link; BTC thấy funnel được cập nhật từ event log thực sự của prototype.

Mọi CTA chính phải hoạt động, không chỉ hiển thị toast giả. Dữ liệu lưu qua reload. Có nút reset demo. Chế độ demo chuyển vai không phải cơ chế auth production. Chỉ dùng dữ liệu giả lập hoặc công khai được phép sử dụng theo thể lệ.

## 8. Kiến trúc kỹ thuật và dữ liệu

Ưu tiên stack repo hiện hữu; nếu trống: Next.js App Router + TypeScript + Tailwind + Lucide + Zod. SVG tự thiết kế, CSS animation nhẹ. Prototype có thể dùng localStorage với schema version và seed; nếu có backend sẵn dùng PostgreSQL/Supabase và phân quyền server. Không bắt buộc vector DB, microservice hay multi-agent orchestration. Production: adapter tích hợp HustlySpace chỉ khi được cấp API, xác thực và quyền dữ liệu.

Entity tối thiểu: User, Campus, Club, Event, Registration, Attendance, Mentor, MentorRequest, Team, TeamRequest, Opportunity, Referral, AnalyticsEvent, Evidence. ID ổn định, relations rõ; Event có origin (internal/external), sourceUrl, lastVerifiedAt, registrationDeadline, startAt, endAt, status, organizerId, capacity. AnalyticsEvent có id, timestamp, anonymous/sessionId, userId tùy chọn, eventName, referralCode; deduplicate. Không đưa secret hoặc PII vào logs.

API đề xuất: POST /api/ai/event-plan, POST /api/ai/recommendations; server validate input/output. `.env.example` chỉ placeholder: AI_API_KEY, AI_MODEL, AI_BASE_URL (nếu provider hỗ trợ). Không yêu cầu key để demo fallback hoạt động. Seed gồm ít nhất 4 campus minh họa, 6 CLB, 8 hoạt động, 6 mentor giả lập, 6 cơ hội, 3 đội. Không gán quan hệ đối tác thật cho các trường có thật. Dùng avatar chữ cái hoặc SVG tự tạo.

## 9. Chiến lược acquire user và vận hành

Pilot 1–3 tháng: 3–5 CLB tự nguyện ở 2–3 trường, workshop miễn phí 1–2 lần/tháng/CLB; CLB chia sẻ link tới fanpage và nhóm được phép; mỗi sự kiện có CTA tham gia hoạt động tiếp theo. HustlySpace cung cấp template, hỗ trợ onboarding BTC, hướng dẫn mentor, tài liệu truyền thông, dashboard. Không cần ký hợp tác cấp trường trước khi thử nghiệm với CLB có thẩm quyền.

Funnel: unique public visits → registrations → attended → activated (tham dự hoặc thực hiện hành động có giá trị) → next activity within 30 days. Theo dõi CAC theo kênh = chi phí kênh / user mới activated; tỷ lệ check-in = attended / registrations; retention 30 ngày theo cohort; referral activation; organizer repeat rate. North Star: số sinh viên hoàn thành ít nhất một hoạt động phát triển có minh chứng mỗi tháng. Không dùng số click như số người tham dự.

Ví dụ giả định pilot: 5 CLB × 2 workshop × 80 lượt đăng ký = 800 lượt đăng ký; giả sử 60% là người mới duy nhất và 60% trong số đó tham dự, có 288 người mới tham dự. Đây là mô hình kiểm chứng, không phải dự báo. Đối chiếu với user thực qua dedup và cohort.

## 10. Doanh thu và roadmap

Miễn phí cho sinh viên xem cơ hội, tham gia campus và workshop miễn phí. Club Pro: analytics, automation, quản lý hoạt động; Campus Pro: quản lý liên CLB, báo cáo; Enterprise: chương trình workshop/mentorship có tài trợ và employer branding minh bạch. Không bán dữ liệu cá nhân. Chỉ tính hợp đồng định kỳ vào MRR, không tính tài trợ một lần.

Giả sử 10K là USD: 40 Club Pro × $50 + 15 Campus Pro × $200 + 10 Enterprise × $500 = $10,000/tháng. Chỉ là phép tính kịch bản, chưa có bằng chứng willingness-to-pay, cần pilot trả phí. Không coi đây là mục tiêu khả thi chắc chắn trong 6 tháng.

| Giai đoạn | Phạm vi |
|---|---|
| Hackathon | 1 flow BTC → workshop → sinh viên → AI gợi ý → referral analytics |
| Tháng 1 | Pilot CLB, landing public, đăng ký/check-in, Event Planner |
| Tháng 2–3 | Mentor matching, tích hợp profile và catalog với quyền phù hợp |
| Tháng 4–6 | Thử nghiệm gói trả phí, trường học, doanh nghiệp, retention và đối tác |
| Sau đó | Mở rộng SEA theo nhu cầu, ngôn ngữ và đối tác địa phương |

## 11. Tiêu chí nghiệm thu UI/UX và QA

- Giao diện có bản sắc riêng với nón lá SVG và hệ thống thương hiệu nhất quán.
- Kiểm tra 1440, 1280, 768, 390, 360px; không overflow ngang, không text cắt, không ảnh lỗi.
- Keyboard navigation, focus rõ, labels, alt text, contrast AA, reduced motion.
- Loading, empty, error, success, duplicate registration, hết chỗ, sự kiện hết hạn, link ngoài, hủy đăng ký, AI timeout và fallback đều có trạng thái.
- Test flow ở mục 7, reload giữ trạng thái, reset hoạt động, analytics đúng số, không có lỗi console nghiêm trọng.
- Chạy lint/typecheck/build theo stack; nếu có Playwright, chụp screenshot desktop/mobile và tự sửa lỗi. Không tuyên bố test pass nếu chưa chạy.
- Không có link giả, nút chết, số liệu thật bị bịa, API key trong repo, nội dung lorem ipsum.
- Ghi cách chạy local, biến môi trường, demo accounts/role switch, giới hạn, đường dẫn deploy nếu thực sự deploy được.

## 12. Pitch và phạm vi nộp

Thông điệp: **We don't just acquire users. We grow builders.**

Hustly Campus giúp HustlySpace tiếp cận cả sinh viên chưa sẵn sàng thi bằng workshop và cộng đồng ngay tại trường. AI giảm công sức tổ chức của CLB và kết nối mỗi người với bước phát triển tiếp theo. BTC có thêm thí sinh, profile có thêm minh chứng, doanh nghiệp có kênh đồng hành, nền tảng có cơ hội doanh thu định kỳ.

Video 3 phút: 0:00–0:25 vấn đề; 0:25–0:45 định vị; 0:45–2:15 demo flow; 2:15–2:40 acquisition và MRR; 2:40–3:00 vision. Founder memo một trang A4: vấn đề quan sát kèm ảnh, ai gặp, giải pháp Expand, AI tạo giá trị gì, ai dùng/trả tiền và kế hoạch 6 tháng. Theo bản README đề bài đã cung cấp trước đó: prototype bấm được, chỉ dùng public/mock data, code mới trong thời gian thi. Kiểm tra lại thể lệ gốc trước khi nộp.

## 13. Definition of Done

Sản phẩm không phải một landing page đẹp nhưng vô dụng. Một BTC phải tạo được hoạt động; một sinh viên mới phải đăng ký được; hệ thống phải đưa ra bước phát triển phù hợp; BTC phải nhìn thấy nguồn tăng trưởng từ chính các thao tác demo. Hình tượng nón lá là ngôn ngữ thiết kế xuyên suốt, không phải vật trang trí ngẫu nhiên.

## Implementation Status

### Vercel và Supabase

Bản công khai ở [hustly-campus.vercel.app](https://hustly-campus.vercel.app). Production dùng PostgreSQL của Supabase qua biến POSTGRES_URL phía máy chủ. Project Vercel là blue-6301/hustly-campus. Cơ sở dữ liệu dùng gói Free tại Singapore. Production dùng AI_API_KEY dạng Secret, AI_BASE_URL và AI_MODEL trên Vercel. Các tính năng AI gọi máy chủ. Khi thiếu cấu hình, quá giới hạn, lỗi nhà cung cấp, quá thời gian hoặc kết quả sai cấu trúc, ứng dụng ghi rõ chế độ mô phỏng.

1. Từ trình duyệt BTC, tạo và công bố một sự kiện mới. Mở **Quảng bá → Link & QR đăng ký nhanh** và gửi liên kết cho trình duyệt thứ hai.
2. Sinh viên đăng ký bằng hồ sơ demo. Đối chiếu mã vé trên điện thoại với **Quản lý → Cập nhật danh sách** trong trình duyệt BTC, rồi chọn **Check-in**. Mở lại hồ sơ sinh viên để xem minh chứng. Trang vé và danh sách đang mở kiểm tra thay đổi sau khoảng 15 giây.
3. Các bảng events, tickets và campaigns trong schema hustly_private bật RLS. API chỉ lưu bản công khai của sự kiện, mã phiên đã băm theo sự kiện cho vé, nguồn đăng ký, mốc thời gian, nội dung và các lượt tương tác của chiến dịch. Danh sách vé yêu cầu khóa BTC riêng từng sự kiện. Không chia sẻ dữ liệu trình duyệt. Đặt lại demo hoặc xóa localStorage sẽ làm mất khóa quản lý và quyền truy cập vé trên máy, dữ liệu đã lưu trên máy chủ vẫn còn.
4. Để chạy với một database PostgreSQL riêng, đặt POSTGRES_URL trong môi trường máy chủ, chạy `node scripts/migrate.mjs` rồi `npm run build` và `npm start`. Nếu lưu biến trong .env.local, dùng `node --env-file=.env.local scripts/migrate.mjs`. Kiểm thử trên database thử nghiệm bằng cách đặt TEST_DATABASE=1 và TEST_URL trỏ tới máy chủ đó rồi chạy `npm test -- tests/database.spec.ts tests/promotion.spec.ts`. Không dùng dữ liệu cá nhân.
5. Ở production, mỗi IP tối đa 20 yêu cầu AI mỗi phút trên cả năm API. Bảng ai_requests giữ bộ đếm theo mã băm thay đổi mỗi phút. Mỗi yêu cầu mới dọn các bộ đếm quá 10 phút. Không lưu IP gốc hoặc nội dung câu hỏi vào bảng này. Để kiểm tra tám tác vụ, đặt TEST_URL trỏ tới bản cần kiểm tra và chạy `node scripts/check-ai.mjs --live`. Lệnh này tiêu hao hạn mức API.
6. Khi đổi schema, chạy migration trước khi deploy. Kiểm tra project và danh sách tệp bằng `npx vercel deploy --dry`, loại tệp .env, ảnh QA và kết quả kiểm thử, sau đó chạy `npx vercel deploy --prod`. Giữ khóa và URL database ở server.

Giao diện hiện tại dùng nền hồng phấn, thanh điều hướng trắng, nút hồng đậm và logo nón lá. Mục 3.2 bên trên giữ lại bảng màu gốc để đối chiếu.

Bản thử nghiệm ngày 18/12/2026 dùng Next.js App Router, React, TypeScript, Tailwind CSS, Lucide, Zod và Be Vietnam Pro đóng gói cục bộ. Thư mục ban đầu gồm `README (1).md` và `hustlyspace-reference.png`. Nội dung giao diện, biểu tượng nón lá và ba mẫu áp phích sự kiện được viết riêng.

### Chạy trên máy

Dùng Node.js 24 và npm 11 như môi trường đã kiểm thử. Trong PowerShell có thể dùng `npm.cmd` và `npx.cmd` nếu chính sách chặn tập lệnh PowerShell.

```sh
npm ci
npm run dev
```

Mở [trang chủ trên máy](http://localhost:3000). Không cần tài khoản, cơ sở dữ liệu hay khóa để chạy kịch bản. Dữ liệu giả lập khởi tạo theo ngày mở lần đầu, gồm 9 CLB, 10 hoạt động trong đó có một danh mục ngoài, 6 mentor, 3 đội. Các ngày hiển thị theo GMT+7. Khi muốn làm mới lịch, chọn **Chuyển vai demo → Đặt lại demo → Xác nhận đặt lại**. Thao tác này chỉ đặt lại khóa `hustly-campus-v1` của ứng dụng trên trình duyệt hiện tại.

### Demo nhanh cho hai vai

Mở [Vào demo](http://localhost:3000/?demo=1) hoặc chọn **Chuyển vai demo** từ menu tài khoản. Các vai phụ và thao tác đặt lại nằm trong **Vai khác và đặt lại demo**.

#### Thử cách cuộc thi tiếp cận sinh viên qua CLB

1. Vào **Ban tổ chức** và công bố một cuộc thi, hoặc chọn một hoạt động nội bộ đang mở ở [Kết nối với CLB](http://localhost:3000/organizer#ket-noi). Ví dụ, thử cuộc thi AI cho 100 sinh viên tại TP.HCM.
2. Chọn **Mời CLB**, sửa lời nhắn và bấm **Gửi lời mời demo**. Danh sách ưu tiên CLB đã xác minh trong dữ liệu mẫu, có chủ đề trùng với hoạt động hoặc cùng địa phương. Thuật toán dùng từ khóa và địa phương, loại chính đơn vị tổ chức.
3. Bấm **Xem với vai CLB**. Đại diện CLB có thể từ chối hoặc **Đồng ý đăng trên campus**. Khi nhận lời, CLB có link và QR riêng. Tin đang mở xuất hiện ở trang trường, trong mục CLB và trong hồ sơ sinh viên học tại trường hoặc đã tham gia campus.
4. Mở tin trên campus, đăng ký với vai sinh viên. Chuyển về **CLB / BTC** để check-in và đối chiếu số đăng ký và tham dự theo từng CLB trong **Nguồn giới thiệu**. Tin tự ẩn khi hết chỗ, đóng đăng ký hoặc hoạt động bị ẩn.

Chín CLB là dữ liệu minh họa. Lời mời, sự đồng ý và lượt xem chỉ lưu trên trình duyệt đang dùng. Link chia sẻ công khai không mang lời nhắn riêng. Với sự kiện mẫu, trình duyệt khác xem được sự kiện nhưng không đồng bộ đăng ký. Sự kiện mới công bố khi có kết nối Supabase hỗ trợ đồng bộ vé. Bản thật cần tài khoản đại diện CLB được xác minh, lưu trữ chung, kiểm soát quyền và mã giới thiệu do máy chủ cấp. Demo không gửi tin nhắn hay đăng lên trang thật của trường.

**Ban tổ chức**

1. Chọn **Workshop** hoặc **Cuộc thi**, chọn tỉnh thành và nhập ý tưởng. Thử “Workshop AI cho 80 sinh viên tại TP.HCM, thực hành chatbot trong 2 giờ”. Chọn **Tạo kế hoạch và poster**.
2. Xem lịch đăng ký, chương trình chi tiết, đầu mối trường và CLB, thư mời mẫu, dự toán, gói tài trợ và hậu cần. Cuộc thi có thêm thể lệ, sản phẩm cần nộp, tiêu chí chấm và giám khảo. Khi chưa chỉ định, lịch mẫu chọn thứ Bảy sau ít nhất hai tuần cho workshop hoặc bốn tuần cho cuộc thi. Ngày công bố là đề xuất. Đăng ký thực sự mở khi BTC công bố và đóng theo hạn đã duyệt.
3. Dùng **Sửa thời gian và địa điểm** để điều chỉnh trước khi duyệt. Với thay đổi lớn như thời lượng hoặc chủ đề, tạo lại nội dung để đồng bộ lịch trình. Tải kế hoạch TXT hoặc poster PNG 1080 × 1440. Trình duyệt dàn chữ trực tiếp từ thông tin sự kiện với Barlow Condensed và minh họa khuôn viên do AI tạo sẵn trong `public/workshop-hall.webp`. Ảnh minh họa dùng chung, không phải ảnh địa điểm đã đặt.
4. Xem trước và duyệt. Sau khi công bố, mở **Kế hoạch nội bộ và poster** để tải lại. Chỉ chia sẻ thông tin công khai. Không tự gửi thư hay đặt chỗ.

Gợi ý trường xếp theo địa phương và lĩnh vực trong danh mục. Các đầu mối công khai đã đối chiếu gồm [CS-UIT AI Club](https://aiclub.uit.edu.vn/), [Phòng CTSV UIT](https://ctsv.uit.edu.vn/bai-viet/lien-he), [danh sách CLB UEH](https://hotro.ueh.edu.vn/bai-viet/q-a-hoat-dong-doan-hoi-dhcq-11850), [Khoa Mỹ thuật công nghiệp TDTU](https://ifa.tdtu.edu.vn/), [CLB Truyền thông TDTU](https://student.tdtu.edu.vn/clb-doi-nhom/chuyen-mon/clb-truyen-thong-khoa-my-thuat-cong-nghiep) và [Phòng CTSV Bách khoa TP.HCM](https://hcmut.edu.vn/news/item/23468). Với trường chưa có thông tin cụ thể, kiểm tra qua website hoặc phòng công tác sinh viên. Các đơn vị trên chưa xác nhận hợp tác. Tên nhà tài trợ, phòng dự kiến và chi phí chỉ dùng để minh họa.

**Sinh viên**

1. Mở [Tìm đội](http://localhost:3000/match). Nếu chưa có hồ sơ, chọn trường, mục tiêu và kỹ năng rồi lưu. Khi bật tìm đội, hệ thống tự đề xuất người phù hợp trong 10 hồ sơ mẫu. Thẻ ghi rõ **AI đề xuất** hoặc **Chế độ mô phỏng**. Bấm ảnh để chuyển người mà không từ chối lời mời.
2. Chọn **Mời vào đội** hoặc đồng ý một trong hai lời mời mẫu để mở trò chuyện. Chỉ tính người đã đồng ý. Khi đủ 3 người, các lời mời chờ được thu hồi. Tin nhắn chỉ lưu trên máy.
3. Trong Tìm đội hoặc Hồ sơ, bấm **Mở đội** để xem thành viên, trưởng đội và kỹ năng còn thiếu. **Sửa đội** cho phép đặt tên, ghi ý tưởng và chọn kỹ năng để cập nhật đề xuất. **Rời đội** cần xác nhận và xóa lịch sử trò chuyện của đội ghép. Các đội dự án đã nhận bạn có thể chọn riêng trong cửa sổ này.
4. Chọn **Tạm dừng tìm đội** để ngừng gợi ý. Tên, ảnh, liên hệ, tiểu sử, tên và ý tưởng của đội, nội dung trò chuyện không được gửi tới API ghép đội. So khớp từ khóa trong tiểu sử diễn ra cục bộ.

### Hustly Campus · Khởi tạo sự kiện từ nguồn lực

1. Mở [Bắt đầu từ nhu cầu](http://localhost:3000/connect). Đại diện doanh nghiệp, nhà tài trợ, CLB, trường hoặc mentor chọn mục tiêu, khu vực, quy mô, ngân sách đã có và nguồn lực có thể cung cấp. Phương án đầu tiên dùng quy tắc. **Nhờ AI chọn phương án** gọi máy chủ để chọn loại sự kiện, hình thức và giải thích. Khi không có kết quả hợp lệ, giao diện ghi rõ mô phỏng.
2. Thử ví dụ có sẵn với 150 sinh viên, 5 triệu đồng và bài toán AI tại TP.HCM. **Gửi đề xuất cho BTC → Xem đề xuất trong vai BTC → Nhận đề xuất và lập kế hoạch**. BTC cũng có thể bắt đầu trực tiếp ở [AI Event Studio](http://localhost:3000/organizer). Hỗ trợ Workshop, Cuộc thi, Hackathon, Business Case Competition, Talkshow và Bootcamp trong một phiên tối đa 480 phút.
3. Trong **Nguồn lực tổ chức**, xem từng nhóm tài trợ, chuyên môn, địa điểm, đồng tổ chức. **Phân tích với AI** cho phép xếp lại ứng viên trong danh mục và soạn câu mời riêng. Mỗi người nhận có đề nghị cụ thể. **Soạn lời mời → Gửi đề xuất demo → Xem vai người nhận** để đồng ý hoặc từ chối. Trở về bản nháp để kiểm tra cam kết. Các vai đại diện cho cả nhóm đối tác trong cùng một trình duyệt.
4. Ví dụ mô phỏng trực tiếp có dự toán 11.550.000 đồng, gồm dự phòng 10%. Khoản cần bổ sung là 6.550.000 đồng. Lời mời đang chờ chỉ giữ chỗ cho khoản đề nghị. Từ chối sẽ giải phóng khoản này. Tiền được tính là cam kết khi đối tác đồng ý, chưa phải tiền đã thu. Hiện vật không quy đổi thành tiền. Đổi brief sẽ yêu cầu xác nhận lại cam kết. BTC có thể duyệt demo với phương án thay thế khi ngân sách thiếu hoặc yêu cầu địa điểm chưa được duyệt.
5. Duyệt và công bố, tiếp tục mời CLB đăng tin qua QR riêng. Đồng tổ chức và đăng tin là hai quyền khác nhau. Sau khi có đối tác tài trợ nhận lời, BTC có thể đánh dấu đã thực hiện quyền lợi và tải báo cáo theo từng đối tác. Với sự kiện đồng bộ qua Supabase, báo cáo dùng số vé còn hiệu lực, số người đã check-in và tỷ lệ check-in. Với sự kiện cục bộ, báo cáo dùng lượt xem, đăng ký và check-in trong trình duyệt. Chưa có dữ liệu về tương tác thương hiệu hay lợi tức đầu tư.
6. Mô phỏng cho phép thay tỷ lệ lấp đầy và tỷ lệ đến. Chỉ dùng tỷ lệ tham dự lịch sử làm giá trị khởi điểm khi có ít nhất ba sự kiện nội bộ đã kết thúc cùng loại, cùng hình thức và tổng cộng 30 lượt đăng ký còn hiệu lực. Đây là giả định cho demo, chưa có mô hình dự báo được kiểm định.

Dữ liệu đối tác, lịch, phí và hạn mức là giả lập. Không gửi thư, đặt phòng, thu tiền hoặc xác nhận quan hệ với bất kỳ đơn vị thật nào. Các thao tác AI dùng `/api/ai/planner` với đầu vào và đầu ra kiểm tra bằng Zod. Chỉ sử dụng dữ liệu mẫu. Thư nội bộ, ngân sách riêng và thông tin đóng góp không nằm trong dữ liệu chia sẻ bằng QR. Trước khi dùng thực tế cần tài khoản theo tổ chức, phân quyền máy chủ, lưu trữ dùng chung, lịch khả dụng, duyệt hồ sơ và quy trình xác nhận thỏa thuận.

### Danh mục đại học và học viện Việt Nam

Mở [Danh mục campus](http://localhost:3000/campus) hoặc chọn **Campus nổi bật → Xem tất cả**. Bản ngày 18/12/2026 có 343 mục ở 31 tỉnh, thành, trong đó có 46 phân hiệu, phân viện hoặc cơ sở. Danh mục bao gồm cả đại học vùng, đại học quốc gia, trường thành viên và học viện chuyên ngành. Tổng số mục không phải số trường độc lập. Chưa xác nhận đủ toàn quốc vì khi đối chiếu, [cổng tuyển sinh của Bộ GD&ĐT](https://tuyensinh.moet.gov.vn/ts/thong-tin) trả về HTTP 404 khi tải trực tiếp.

- Các màn hình tìm trường, hồ sơ sinh viên và tạo workshop cùng dùng `lib/campuses.json`. Có thể tìm bằng tiếng Việt có dấu hoặc không dấu, tên viết tắt, mã hoặc địa phương. Ví dụ, thử “bach khoa”, “PTIT” hoặc “TPHCM”. Liên kết của bốn campus giả lập cũ vẫn mở được.
- Tên và địa phương tham khảo [HOCMAI](https://huongnghiep.hocmai.vn/ma-truong), [VietJack](https://www.vietjack.com/thong-tin-tuyen-sinh/ma-truong-dai-hoc.jsp) và các trang công khai của trường. Một số thay đổi được đối chiếu với [thông tin sắp xếp các trường CAND](https://xaydungchinhsach.chinhphu.vn/sap-xep-sap-nhap-to-chuc-lai-cac-hoc-vien-truong-cong-an-nhan-dan-119260918164802543.htm), [Bộ Tư pháp](https://moj.gov.vn/portal/danh-ba/danh-ba-dien-thoai/hoc-vien-tu-phap-fc9c.html) và [Học viện ACST](https://www.acst.edu.vn/contact).
- Danh mục tĩnh phục vụ tìm kiếm. Mã cũ và tên viết tắt hỗ trợ tra cứu, cần kiểm tra thông báo chính thức của trường trước khi dùng để tuyển sinh. Lĩnh vực lọc theo tên và chủ đề minh họa. Tất cả CLB, nhóm tổ chức, workshop, xác minh và số liệu hoạt động đều giả lập. Việc xuất hiện trong danh mục không hàm ý trường là đối tác HustlySpace.

### Hồ sơ sinh viên và HACK@HUSTLY 2026

Theo yêu cầu cập nhật, giao diện dùng nền hồng phấn chuyển sắc, thanh điều hướng trắng, chữ hồng đậm và khung vuông. Áp phích sinh viên thay cho nón lá lớn ở đầu trang. Logo, avatar và dải phân cách giữa sự kiện và campus vẫn dùng họa tiết nón lá. Áp phích được tạo bằng AI riêng cho Hustly Campus và lưu cục bộ trong `public/campus-poster.webp`. Sáu mentor dùng chân dung minh họa do AI tạo trong `public/mentors.webp`. Tên và vai trò đều giả lập. Đây không phải danh sách giám khảo của BTC.

- Mở [Cuộc thi](http://localhost:3000/hack), chọn Enhance, Expand hoặc Pivot. Bấm **Xem ý tưởng → Lưu vào hồ sơ**. Các ý tưởng và độ khó là gợi ý của prototype. Ba hướng dự thi lấy từ [booklet của BTC](https://drive.google.com/file/d/1c0gS0M9x1d6NrGTUlyJoeAMXlENXf0Ih/view?usp=sharing).
- Mở [Tạo hồ sơ](http://localhost:3000/onboarding) hoặc chọn **Sinh viên → Hồ sơ của tôi → Sửa hồ sơ**. Có thể chọn avatar pixel, tên viết tắt hoặc ảnh JPG, PNG, WebP tối đa 5 MB. Ảnh được cắt vuông 256 px trong trình duyệt. Chọn tối đa 8 kỹ năng và bật tìm đội nếu muốn. Khi thiếu tên trường, chọn **Trường khác**. Tên nhập tay chỉ lưu trong hồ sơ.
- Chỉ dùng dữ liệu thử nghiệm. Ảnh, tên hiển thị, Telegram, GitHub, phần giới thiệu và liên kết bài thi lưu trong localStorage, không gửi sang model. Gói hồ sơ gợi ý chỉ gồm mã cơ sở, mục tiêu, ngành, kỹ năng và lịch rảnh. Tránh dùng thiết bị chung vì chuyển vai demo không phải xác thực.
- Trong [Hồ sơ](http://localhost:3000/me), mở tin để đánh dấu đã đọc, xem đội, lưu liên kết Drive và prototype, tự đánh dấu năm việc chuẩn bị bài nộp. Tiến độ tự khai độc lập với xác nhận của BTC. Danh sách tin tóm tắt từ thông báo và tài liệu công khai, không đồng bộ trực tiếp.
- Đối chiếu [trang cuộc thi](https://www.hustlyspace.com/c/6Egf9ne6yu) và [thông báo BTC](https://www.hustlyspace.com/competition/1bc0393a-5b01-4608-9a4d-13d2ec9d479e/pool) ngày 18/12/2026. Phần mô tả vòng thi có nhắc pitch deck, checklist trong Campus theo booklet cuối ở trang 5–6. Nộp thật qua tài khoản dự thi trên HustlySpace. Bản preview riêng tư yêu cầu đăng nhập chủ sở hữu, nên cần kiểm tra quyền truy cập trước khi cung cấp cho giám khảo.

### Quỹ giải thưởng và dự toán

Trong [Tạo sự kiện](https://hustly-campus.vercel.app/try), nhập “EdTech Hackathon cho 120 sinh viên, trực tiếp, tổng giải thưởng 100 triệu đồng”. Kiểm tra quỹ giải ngay dưới ô ý tưởng. Số tiền BTC nhập ở **Ngân sách và quy mô → Tổng giải thưởng** được ưu tiên hơn số đọc từ ý tưởng. **Ngân sách hiện có** là vốn của BTC, tách riêng với khoản chi này.

AI soạn nội dung khi có phản hồi hợp lệ. Ứng dụng tính dự toán bằng đơn giá minh họa và dự phòng 10% trên toàn bộ chi phí. Với 120 người tham gia trực tiếp và 100 triệu tiền thưởng, tổng dự kiến là 117.260.000 đồng. Với cuộc thi chưa nêu số tiền, 3 triệu là mức tạm tính. Chọn **Sửa thông tin chung** để cập nhật cả bản nháp cũ hoặc nhập 0 nếu không có giải tiền mặt. Danh mục tài trợ là dữ liệu minh họa, chưa có cam kết thực tế.

### Nhập câu hỏi hoặc mô tả workshop

Mở [ô Hỏi Hustly AI](http://localhost:3000/#hoi-ai) ngay dưới hai nút chính ở trang chủ. Chọn **Hỏi Hustly AI** để tìm mentor, đội hoặc hoạt động. Chọn **Soạn workshop** để nhập một câu như “Workshop Python cho 50 sinh viên năm nhất trong 90 phút”. Nút **Dùng ví dụ** điền câu mẫu để bạn sửa trước khi gửi.

- `POST /api/ai/assistant` nhận loại yêu cầu và văn bản 2–600 ký tự. Khi có khóa, máy chủ gửi câu hỏi cùng dữ liệu demo phù hợp đến nhà cung cấp. Không nhập thông tin riêng tư. Đường dẫn điều hướng do ứng dụng chọn từ danh sách có sẵn. Khi AI không phản hồi hợp lệ, ứng dụng ghi rõ chế độ mô phỏng.
- Với workshop, xem kết quả và bấm **Mở Studio với vai BTC** để áp dụng vào biểu mẫu. Có thể nhập trực tiếp ở phần **Điền nhanh bằng AI** trong [AI Event Studio](http://localhost:3000/organizer/new). Kiểm tra các giá trị điền sẵn, nhất là trường, đơn vị tổ chức, lịch và địa điểm trước khi tạo nháp. Áp dụng một yêu cầu mới thay nội dung đang soạn. Hoạt động chỉ công khai khi BTC duyệt và công bố.
- Trong chế độ phát triển, `instrumentation-client.ts` tạm giữ các thuộc tính `bis_skin_checked`, `bis_register` và `__processed_<UUID>__` do tiện ích thêm vào HTML ban đầu. Khi React thay màn hình chờ, mã dừng theo dõi và khôi phục chúng trên các phần tử còn lại. Để thử lại trên máy, chạy `npm run dev`, sau đó chạy `$env:TEST_URL="http://localhost:3000"; npm.cmd test -- tests/hydration.spec.ts` trong một cửa sổ PowerShell khác. Xem [tài liệu Next.js về hydration](https://nextjs.org/docs/messages/react-hydration-error).

### Cấu hình AI

Nếu chưa có `.env`, có thể sao chép `.env.example` thành `.env`. Giữ nguyên tệp hiện có nếu đã cấu hình. Điền khóa riêng vào `AI_API_KEY` trên máy chủ rồi khởi động lại Next.js. Mẫu dùng `AI_BASE_URL=https://api.fableaiapi.com/v1` và `AI_MODEL=claude-opus-5-5`. Có thể thay bằng nhà cung cấp tương thích OpenAI Chat Completions. Không thêm tiền tố `NEXT_PUBLIC_` cho khóa và không ghi khóa thật vào tệp mẫu.

- `POST /api/ai/planner` nhận loại sự kiện, thành phố và mô tả. Model đề xuất nội dung, quy mô, hình thức, thời lượng và hậu cần. Ứng dụng tính lịch, gợi ý trường, tra đầu mối và lập dự toán theo quy tắc.
- `POST /api/ai/peers` chỉ nhận trường, ngành, mục tiêu, kỹ năng, hướng thi và thời gian rảnh. Máy chủ kiểm tra thứ tự ID trước khi dùng. Khi không có AI, ứng dụng vẫn xếp hạng bằng quy tắc.
- `POST /api/ai/event-plan` nhận brief và trả về tám trường nội dung có thể chỉnh sửa. BTC phải duyệt trước khi công bố. Sửa nội dung sẽ hủy trạng thái duyệt.
- `POST /api/ai/recommendations` nhận thuộc tính học tập và danh mục demo. Bộ lọc loại hoạt động đã đăng ký, quá hạn, hết chỗ, không đủ điều kiện nhập môn hoặc trùng giờ không rảnh. Model chỉ được chọn ID có trong danh sách. Lý do hiển thị được tạo từ dữ liệu danh mục và hồ sơ.
- Máy chủ yêu cầu JSON có schema và kiểm tra kết quả với Zod. Bộ lập kế hoạch đầy đủ có giới hạn 65 giây và không thử lại. Các tác vụ còn lại có giới hạn mặc định 40 giây cho cả hai lần gọi, thử lại tối đa một lần với lỗi HTTP 5xx. Khi thiếu khóa hay model, quá hạn, sai schema hoặc lỗi mạng, giao diện ghi **Chế độ mô phỏng**. Khi đã cấu hình, chỉ nhập dữ liệu giả lập vì brief, mục tiêu và các thuộc tính học tập có thể gửi tới nhà cung cấp. Không có tác vụ gửi email, đăng mạng xã hội hoặc tự động nhắn tin.

### Vai trò và checklist trình diễn

Chọn **Vào demo** ở đầu trang hoặc **Chuyển vai demo** ở chân trang. Tất cả vai dùng chung một phiên thử nghiệm và không nhập mật khẩu. Người dùng thử gồm khách, sinh viên SV01, CLB / BTC, đại diện CLB, mentor, nhà trường, doanh nghiệp và admin. Mentor quản lý hộp yêu cầu giả lập của cả danh bạ. BTC kiêm trưởng đội để kiểm tra chấp nhận hoặc từ chối yêu cầu vào đội.

1. Từ trang chủ chọn **Tổ chức cùng Hustly → Tạo workshop thủ công**. Giữ chủ đề “AI từ con số 0” và đối tượng chưa từng thi hackathon. Chọn ngày trong tương lai.
2. Tạo bản nháp, sửa tiêu đề, xem trước, duyệt và công bố. Kiểm tra ngày giờ, sức chứa và liên kết của CLB.
3. Trong **Quảng bá → Link & QR đăng ký nhanh**, chọn **Mở trang công khai** để giữ cùng phiên. Nút QR mở bản lớn có thể quét. Liên kết workshop mới chứa bản nén các trường công khai sau dấu `#`, không gồm ngân sách, danh sách đăng ký hay hồ sơ. Nếu nội dung vượt giới hạn QR, dùng nút sao chép liên kết đầy đủ. Với localhost, thiết bị khác cần URL mà thiết bị đó truy cập được.
4. Chọn đăng ký với vai sinh viên, chọn trường và mục tiêu AI, lưu rồi xác nhận đăng ký. Kiểm tra vé, tệp lịch ICS và khả năng tải lại. Có thể hủy vé trước check-in.
5. Chuyển về CLB / BTC, mở **Quản lý**, chọn đúng hoạt động và check-in SV01. Chuyển về sinh viên để xem minh chứng, ghi bài thực hành, xem gợi ý, gửi yêu cầu mentor hoặc tìm đội.
6. Mở **Vé & mời bạn** và sao chép liên kết. Quay lại BTC kiểm tra nguồn, lượt mời và hành động tiếp theo. Dùng vai mentor để phản hồi yêu cầu và vai BTC để xem số liệu tổng hợp.
7. Dùng `/events` để kiểm tra sự kiện đã đóng, hết chỗ và liên kết ngoài Kaggle. Trang ngoài không cấp vé, không ghi nhận đăng ký.

### Điều hướng và quảng bá

- **Cuộc thi** mở `/competitions`. Danh sách lấy các cuộc thi, hackathon và Business Case Competition đã công bố trong phiên demo. Tìm theo tên, chủ đề hoặc trường và lọc theo trạng thái. Trang `/hack` giữ thông tin riêng của HACK@HUSTLY. Kaggle được liệt kê riêng trong nguồn ngoài.

- Trang chủ có hai lối chính. **Tìm sự kiện** dẫn sinh viên đến danh sách hoạt động. **Tổ chức cùng Hustly** mở không gian BTC với bốn mục **Tạo sự kiện**, **Đối tác**, **Quảng bá**, **Quản lý**. CLB có thể mở trực tiếp `/try` để thử lập kế hoạch miễn phí mà không cần tài khoản.
- Trong **Quảng bá**, chọn nhận đăng ký hoặc **Mời CLB dùng thử miễn phí** rồi **Tạo liên kết theo dõi**. Chọn kênh, sao chép nội dung để tự đăng. Với sự kiện, tải poster có QR đến trang đăng ký. Trang này có nút **Tổ chức sự kiện của bạn**. Không tự động đăng bài, gửi thư hay liên hệ đối tác.
- **Hiệu quả** thống kê theo kênh, mỗi mã phiên trình duyệt chỉ tính một lần ở mỗi bước. Số liệu này không xác minh danh tính. Trên Vercel, Supabase lưu chiến dịch, mã phiên theo bước và phản hồi với hạn truy cập tối đa 7 ngày. Khi không cấu hình database, dữ liệu chiến dịch trong RAM có thể mất sau khi máy chủ khởi động lại. Nếu liên kết hết hạn, ngừng liên kết cũ rồi tạo lại. QR trỏ tới localhost chỉ dùng được trên cùng máy.
- Trong lời mời tài trợ, mở **Hồ sơ tài trợ riêng** để tạo đường dẫn riêng cho doanh nghiệp. Người giữ liên kết có thể phản hồi một lần trước giờ diễn ra sự kiện và xem thêm chương trình tại `/funding`. BTC chọn **Cập nhật phản hồi** nếu doanh nghiệp mở ở trình duyệt khác. Đây là mô phỏng, chưa xác thực người nhận và không tạo cam kết tài chính. Bản triển khai thực cần kho dữ liệu dùng chung, xác thực, phân quyền và giới hạn tần suất.

### Kiểm thử và preview

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium --only-shell
npm test
npm start
```

Nếu máy đã có Google Chrome, có thể bỏ qua bước cài Chromium và chạy `$env:PLAYWRIGHT_CHANNEL="chrome"` trong PowerShell trước `npm.cmd test`.

Playwright tự mở bản production trên cổng 3177 với AI mô phỏng để tránh gọi model tính phí trong kiểm thử. Thư mục `qa/` chứa ảnh chụp trang chủ ở 1440, 1280, 768, 390 và 360 px cùng các màn hình nội bộ trên điện thoại. Test gồm giải mã ảnh QR thực, mở ở ngữ cảnh trình duyệt khác, xác minh số liệu, kiểm tra phản hồi AI lỗi và timeout giả lập, cùng kiểm tra độ tương phản tự động bằng axe trên sáu trang. Kiểm tra tự động chưa bao phủ toàn bộ WCAG.

Bản preview riêng tư trên Sites dùng cùng React, CSS và các hàm xử lý API, đóng gói thành Cloudflare Worker bằng `npm run preview:build`. Chạy `node scripts/serve-preview.mjs` để kiểm tra trên cổng 3181 và đặt `TEST_URL=http://127.0.0.1:3181` khi chạy Playwright với Worker. Không đóng gói khóa máy cá nhân. Worker chưa được cấu hình khóa sẽ chạy mô phỏng.

### Giới hạn và giả định

- Một sinh viên demo trên mỗi trình duyệt và origin. Chuyển vai chỉ phục vụ trình diễn. Hồ sơ, tin nhắn, ghép đội và phần lớn nhật ký phân tích lưu trên localStorage. Chỉ các sự kiện mới công bố khi có kết nối Supabase đồng bộ vé qua thiết bị. Các sự kiện mẫu và bản chạy không cấu hình database vẫn dùng dữ liệu cục bộ. Liên kết không có chữ ký và không phải bằng chứng xác thực. Trang riêng tư trên Sites yêu cầu chủ sở hữu đăng nhập.
- Với sự kiện đồng bộ qua Supabase, mục Quản lý và báo cáo tài trợ chỉ tính vé còn hiệu lực và lượt check-in từ các thiết bị. Lượt xem, lời mời và lượt quay lại không được đồng bộ.
- Với sự kiện cục bộ, lượt xem được tính duy nhất theo phiên và từng hoạt động. Số đăng ký tính người từng đăng ký, kể cả khi hủy. Danh sách vé chỉ tính đăng ký còn hiệu lực. Người mới là lần đăng ký đầu tiên trong phiên dữ liệu, kích hoạt tính theo check-in. Hành động tiếp theo trong 30 ngày gồm đăng ký mới, yêu cầu mentor, yêu cầu vào đội hoặc nộp bài thực hành. Lượt mời là người đã sao chép hoặc mở liên kết mời, không suy diễn người nhận đã tham dự. Không có dữ liệu chi phí để báo cáo CAC.
- Chưa tích hợp API HustlySpace, xác thực trường, thanh toán, gửi thông báo thật, báo cáo vi phạm đầy đủ, phân tích cohort dài hạn hay quản trị lịch mentor nâng cao. Dữ liệu xác minh, chỗ trống và check-in đều giả lập. Hệ thống chính thức cần phân quyền máy chủ, cơ sở dữ liệu dùng chung, giao dịch chống trùng, mã QR được ký, kiểm duyệt, giới hạn tần suất gọi AI, chính sách đồng ý và thời hạn lưu dữ liệu.
