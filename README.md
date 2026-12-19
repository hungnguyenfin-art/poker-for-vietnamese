# Poker for Vietnamese

App học poker giải đấu (MTT) theo tư duy GTO bằng tiếng Việt.

- **Bản web chạy trực tiếp:** https://hungnguyenfin-art.github.io/poker/
- **Bản iOS:** đóng gói bằng Capacitor (`www/`) hoặc bản SwiftUI native (`ios-native/`), build trên máy Mac của GitHub Actions.
- Trang cho App Store: [Hỗ trợ](https://hungnguyenfin-art.github.io/poker/support.html) · [Chính sách quyền riêng tư](https://hungnguyenfin-art.github.io/poker/privacy.html)

- Hướng dẫn đưa lên App Store: [HUONG-DAN.md](HUONG-DAN.md)
- Nội dung trang App Store: [APP-STORE-LISTING.md](APP-STORE-LISTING.md)
- Build: tab **Actions** → **iOS – build & upload lên TestFlight** → **Run workflow**

## Cấu trúc
- `src/` – mã nguồn app (HTML/CSS + các file JS)
- `build.sh` – ghép mã nguồn: `./build.sh web` → `web/index.html` (bản trên link Claude), `./build.sh ios` → `www/index.html` (bản iOS)
- `web/index.html` – bản web đầy đủ (AI Coach, Thư viện, đa ngôn ngữ)
- `www/index.html` – bản iOS mà workflow đóng gói
- `ios-native/` – app SwiftUI native (iOS 17+), xem `ios-native/README.md`

## Kiểm tra tự động (GitHub Actions)
- **Web – build & kiểm tra**: build `web/` và `www/` từ `src/`, kiểm tra cú pháp JavaScript
- **iOS native – build & test**: `swift test` + `xcodebuild build/test` trên iOS Simulator
- **iOS – build & upload lên TestFlight**: chạy tay, cần 4 secret Apple

Cập nhật app iOS: sửa `src/`, chạy `./build.sh ios`, commit rồi chạy lại workflow với số phiên bản cao hơn.
