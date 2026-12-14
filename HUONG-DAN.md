# Đưa "Poker for Vietnamese" lên App Store – không cần máy Mac

Gói này chứa sẵn bản app cho iOS và quy trình build tự động trên **máy Mac đám mây của GitHub** (dùng Xcode 26, đúng yêu cầu hiện tại của Apple).

| Thư mục / file | Nội dung |
|---|---|
| `www/index.html` | App bản iOS: chỉ tiếng Việt, đã ẩn AI Coach và Thư viện, vẫn giữ Giải đấu Hà Nội (có Royal Poker) và News – Nhà vô địch |
| `assets/` | Icon 1024×1024 và màn hình khởi động |
| `capacitor.config.json` | Tên app: **Poker for Vietnamese**, Bundle ID: **vn.pokerforvietnamese.app** |
| `.github/workflows/ios.yml` | Quy trình build, ký số và tải lên TestFlight |
| `docs/` | Trang Hỗ trợ và Chính sách quyền riêng tư (Apple bắt buộc phải có) |
| `store-screenshots/` | 6 ảnh chụp màn hình 1320×2868 (iPhone 6.9") để đăng lên App Store |
| `APP-STORE-LISTING.md` | Nội dung mô tả, từ khoá, câu trả lời phân loại độ tuổi và ghi chú gửi đội duyệt app |

Muốn đổi Bundle ID thì sửa `appId` trong `capacitor.config.json` **trước bước 1**. Sau khi tạo app trên App Store Connect thì không đổi được nữa.

---

## Bước 1 – Đăng ký Bundle ID
1. Vào https://developer.apple.com/account → **Certificates, IDs & Profiles** → **Identifiers** → nút **+**.
2. Chọn **App IDs** → **App** → Continue.
3. Description: `Poker for Vietnamese`. Chọn **Explicit**, Bundle ID: `vn.pokerforvietnamese.app`. Không cần tick Capability nào → **Register**.
4. Ghi lại **Team ID**: vào trang **Membership details**, đó là chuỗi 10 ký tự, ví dụ `AB12CD34EF`.

## Bước 2 – Tạo app trên App Store Connect
1. Vào https://appstoreconnect.apple.com → **Apps** → **+** → **New App**.
2. Điền như sau:
   - Platforms: **iOS**
   - Name: `Poker for Vietnamese`. Nếu tên đã có người dùng, thử `Poker for Vietnamese – GTO`.
   - Primary Language: **Vietnamese**
   - Bundle ID: chọn `vn.pokerforvietnamese.app`
   - SKU: `pokervn001`
   - User Access: Full Access

## Bước 3 – Tạo khoá API (dùng để build tự ký số)
1. Trên App Store Connect, vào **Users and Access** → tab **Integrations** → **App Store Connect API** → **Team Keys** → **+**.
2. Name: `GitHub build`. Access: **Admin**. Cần quyền Admin để máy build tự tạo chứng chỉ ký app.
3. Bấm **Download API Key** để tải file `AuthKey_XXXXXXXXXX.p8`. **File này chỉ tải được 1 lần**, hãy cất kỹ và không gửi cho ai.
4. Ghi lại **Key ID** (10 ký tự) và **Issuer ID** (dạng UUID, nằm phía trên danh sách khoá).

## Bước 4 – GitHub (đã xong phần code)
Claude đã đẩy toàn bộ code lên repo **hungnguyenfin-art/poker-for-vietnamese**. Bạn chỉ cần nhập khoá:

Vào repo → **Settings → Secrets and variables → Actions → New repository secret**, tạo 4 secret:

| Tên secret | Giá trị |
|---|---|
| `APPLE_TEAM_ID` | Team ID ở bước 1 |
| `ASC_KEY_ID` | Key ID ở bước 3 |
| `ASC_ISSUER_ID` | Issuer ID ở bước 3 |
| `ASC_KEY_P8` | Mở file `.p8` bằng Notepad, copy **toàn bộ**, kể cả dòng `-----BEGIN PRIVATE KEY-----` và `-----END PRIVATE KEY-----` |

Repo đang để **Private**:
- Máy Mac của GitHub tính phút gấp 10 lần với repo private. Gói miễn phí đủ cho vài lần build mỗi tháng (mỗi lần khoảng 20 phút); nếu hết phút, chuyển repo sang Public (code không chứa khoá hay mật khẩu nào).
- GitHub Pages (bước 5) với repo private cần gói trả phí. Nếu không muốn trả phí, chuyển repo sang Public, hoặc đặt 2 trang trong thư mục `docs/` ở nơi khác (Google Sites, Notion công khai…).

## Bước 5 – Bật trang Hỗ trợ và Chính sách quyền riêng tư
1. Mở `docs/index.html` và `docs/privacy.html` trên GitHub (bấm biểu tượng bút chì để sửa), thay `EMAIL_CUA_BAN` bằng email của bạn rồi Commit.
2. Vào **Settings → Pages**, Source: **Deploy from a branch**, Branch: `main`, thư mục `/docs` → **Save**.
3. Sau khoảng 1–2 phút sẽ có hai link:
   - Hỗ trợ: `https://<tên-github>.github.io/poker-for-vietnamese/`
   - Quyền riêng tư: `https://<tên-github>.github.io/poker-for-vietnamese/privacy.html`

## Bước 6 – Build và gửi lên TestFlight
1. Vào tab **Actions**. Nếu GitHub hỏi thì bấm **I understand… enable**.
2. Chọn **iOS – build & upload lên TestFlight** → **Run workflow** → version `1.0.0` → **Run workflow**.
3. Chờ khoảng 15–25 phút. Dấu ✅ xanh là đã gửi lên Apple.
   - Nếu có dấu ❌: bấm vào bước bị đỏ, copy đoạn lỗi cuối và gửi cho Claude để sửa.
4. Sau 10–30 phút, build xuất hiện trong App Store Connect → app → **TestFlight**.
5. Thêm bạn vào **Internal Testing**, cài app **TestFlight** trên iPhone để chạy thử.

Mỗi lần cập nhật app: thay `www/index.html` bằng bản mới, rồi chạy lại bước 6 với version cao hơn, ví dụ `1.0.1`. Số build tự tăng.

## Bước 7 – Điền thông tin cửa hàng và gửi duyệt
Vào App Store Connect → app → bản **1.0 Prepare for Submission**:
1. **Screenshots**: kéo 6 ảnh trong `store-screenshots/` vào ô iPhone **6.9"**.
2. **Promotional Text, Description, Keywords, Support URL**: copy từ `APP-STORE-LISTING.md`.
3. **Build**: chọn build vừa tải lên.
4. **App Information**:
   - Category: **Education**, phụ **Reference**
   - Age Rating: trả lời theo `APP-STORE-LISTING.md`. Kết quả sẽ là **18+**.
   - Privacy Policy URL: link ở bước 5
5. **App Privacy** → Get Started → chọn **No, we do not collect data from this app** → Publish.
6. **Pricing and Availability**: Free. Chọn quốc gia muốn phát hành.
7. **App Review Information**:
   - Bỏ tick Sign-in required
   - Điền số điện thoại và email liên hệ
   - Dán phần **Notes** trong `APP-STORE-LISTING.md`
8. Bấm **Add for Review → Submit**. Apple thường duyệt trong 1–3 ngày.

## Lưu ý quan trọng
- **Rủi ro bị từ chối (bạn đã chọn giữ):** mục Giải đấu Hà Nội và Nhà vô địch đăng buy-in, tiền thưởng của CLB poker tiền thật. Apple có thể:
  - bắt khai Gambling = Yes (app 18+);
  - yêu cầu giấy phép, giới hạn quốc gia phát hành;
  - từ chối app theo mục 5.3.
  
  Nếu bị từ chối, phương án nhanh nhất là bản cập nhật bỏ 2 mục này. Claude có thể làm trong vài phút.
- **Lịch giải trong app không tự cập nhật:** app iOS dùng dữ liệu đóng sẵn tại thời điểm build (lịch, nhà vô địch). Muốn dữ liệu mới thì build lại, hoặc làm thêm một máy chủ nhỏ để cấp dữ liệu.
- **Thư viện chưa có trên iOS:** sách lưu trong kho dữ liệu của link app trên Claude nên bản 1.0 ẩn mục này. Bản 1.1 có thể chuyển sách sang Supabase để app iOS đọc được.
- **Chỉ có tiếng Việt:** các ngôn ngữ khác trên bản web đang dịch tự động bằng Claude nên không dùng được trong app độc lập. Có thể bổ sung bản dịch có sẵn ở phiên bản sau.
