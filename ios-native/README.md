# Poker VN – bản iOS native (Swift + SwiftUI)

Bản native của web app “Poker for vietnamese”, iOS 17+, chỉ tiếng Việt.
Có đủ tính năng của bản web, trừ AI Coach và Thư viện.

## Cấu trúc

```
ios-native/
├── project.yml                  # XcodeGen → PokerVN.xcodeproj (không commit .xcodeproj)
├── scripts/export-data.mjs      # Xuất dữ liệu + fixture từ ../src (JS web) sang JSON
├── Packages/PokerCore/          # Swift Package thuần Foundation: engine, range, quiz, tiến độ, giải đấu
│   ├── Sources/PokerCore/Resources/*.json   # dữ liệu đóng gói (sinh bởi script, không sửa tay)
│   └── Tests/PokerCoreTests/                # test 1:1 với web (Fixtures sinh từ engine JS)
├── App/                         # SwiftUI app
│   ├── DesignSystem/            # Theme (màu sáng/tối của web), components, lá bài, ma trận 13×13
│   ├── Features/                # Home/Academy, Range, Practice, Tools, Tournaments, Profile
│   └── Resources/Assets.xcassets
└── AppTests/                    # test cho AppModel (lưu/khôi phục tiến độ, điều hướng)
```

## Lệnh

```bash
# đồng bộ dữ liệu sau khi sửa web (src/*.js)
node ios-native/scripts/export-data.mjs

# test core (macOS hoặc Linux)
cd ios-native/Packages/PokerCore && swift test

# sinh project và build cho Simulator
cd ios-native && xcodegen generate
xcodebuild -project PokerVN.xcodeproj -scheme PokerVN \
  -destination 'platform=iOS Simulator,name=iPhone 16' CODE_SIGNING_ALLOWED=NO build test
```

Mỗi lần push thay đổi trong `ios-native/`, workflow `.github/workflows/ios-native-ci.yml` sẽ tự chạy:
- `swift test` trên Linux và macOS;
- `xcodegen`, sau đó `xcodebuild build` và `xcodebuild test` trên iOS Simulator.

## Dữ liệu

- Range, bài học, quiz, lịch giải và nhà vô địch được lấy nguyên từ mã nguồn web. Dữ liệu không được nhập tay hay bịa ra.
- Lịch giải đấu được đóng gói tại thời điểm build. Bản này chưa kết nối feed cập nhật hằng giờ của bản web.
- Tiến độ học lưu ở `Application Support/progress.json`. File dùng cùng định dạng JSON với localStorage của web, nên xuất/nhập qua lại được.
