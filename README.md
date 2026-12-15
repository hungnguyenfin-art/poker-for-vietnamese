# Poker for Vietnamese – iOS

App học poker giải đấu (MTT) theo tư duy GTO bằng tiếng Việt, đóng gói iOS bằng Capacitor và build trên máy Mac của GitHub Actions.

- Hướng dẫn đưa lên App Store: [HUONG-DAN.md](HUONG-DAN.md)
- Nội dung trang App Store: [APP-STORE-LISTING.md](APP-STORE-LISTING.md)
- Build: tab **Actions** → **iOS – build & upload lên TestFlight** → **Run workflow**

## Cấu trúc
- `src/` – mã nguồn app (HTML/CSS + các file JS)
- `build.sh` – ghép mã nguồn: `./build.sh web` → `web/index.html` (bản trên link Claude), `./build.sh ios` → `www/index.html` (bản iOS)
- `web/index.html` – bản web đầy đủ (AI Coach, Thư viện, đa ngôn ngữ)
- `www/index.html` – bản iOS mà workflow đóng gói

Cập nhật app iOS: sửa `src/`, chạy `./build.sh ios`, commit rồi chạy lại workflow với số phiên bản cao hơn.
