/* ===== GTO ACADEMY — Giáo trình Range Matrix (tournament 9-max / 8-max, BB ante) =====
   Tokens trong body: [[MX:chartId]] = ma trận chart thật trong app; [[RG:notation|chú thích]] = ma trận một range viết bằng ký hiệu. */
const LESSON_SRC = [
{ id: 'b0', name: 'Nhập môn', vi: '', mk: '', lessons: [
 { id: 'b01', t: 'Range là gì? Vì sao phải nghĩ theo range', lvl: 1, body: `
<p><b>Range</b> là tập hợp <b>tất cả các hand</b> một người chơi có thể đang cầm trong một tình huống, dựa trên vị trí và hành động của họ.</p>
<p>Người mới thường nghĩ: “Chắc anh ta có AK”. Người chơi giỏi nghĩ: “Với việc open từ UTG ở 40bb, anh ta có pair 55+, Ax suited mạnh, AK, AQ, KQ… – trong đó AK chỉ là một phần nhỏ”.</p>
<ul><li>Bạn <b>không bao giờ biết chắc</b> bài đối thủ → đoán một hand cụ thể thường sai.</li><li>Nghĩ theo range giúp bạn tính được <b>bạn thắng bao nhiêu phần trăm</b> trước toàn bộ khả năng của đối thủ.</li><li>Chính bạn cũng có một range: đối thủ giỏi sẽ đọc range của bạn, không đọc hand của bạn.</li></ul>
[[MX:9max-40-UTG-rfi]]
<div class="ex"><b>Ma trận 13×13</b> là công cụ trực quan để nhìn range: mỗi ô là một loại hand, ô được tô màu nghĩa là hand đó nằm trong range. Toàn bộ giáo trình này dạy bạn đọc và dùng ma trận đó.</div>`,
  q: { q: 'Range của đối thủ là gì?', o: ['Hand mạnh nhất họ có thể có', 'Tất cả các hand họ có thể đang cầm trong tình huống đó', 'Hand họ đã show lần trước', 'Số chip của họ'], a: 1, e: 'Range là toàn bộ tập hand phù hợp với vị trí và hành động của đối thủ.' } },
 { id: 'b02', t: 'Đọc một chart preflop từng bước', lvl: 1, body: `
<p>Mỗi chart trong app trả lời một câu hỏi cụ thể. Đọc theo 4 bước:</p>
<ol><li><b>Bàn và stack:</b> 9-max hay 8-max, 40bb, 30bb, 25bb, 20bb hay 12bb.</li><li><b>Tình huống:</b> mở pot (RFI), đối mặt open, hay đối mặt 3-bet – và vị trí của bạn so với đối thủ.</li><li><b>Tìm hand:</b> lá cao chọn hàng; suited nhìn bên phải đường chéo, offsuit nhìn bên dưới.</li><li><b>Đọc màu:</b> mỗi màu là một hành động, ô xám là fold; ô chia màu là trộn hành động.</li></ol>
[[MX:9max-40-CO-rfi]]
<div class="ex"><b>Ví dụ:</b> bạn ở CO, 40bb, mọi người trước đã fold, bạn cầm K9s. Mở chart “CO Open”, tìm hàng K, cột 9 phía trên đường chéo → ô có màu Raise → bạn open.</div>
<p>Luyện ngay bằng tab <b>Range Trainer</b>: mỗi tình huống là một lần đọc chart như trên.</p>`,
  q: { q: 'Bạn cầm Q8o. Ô của hand này nằm ở đâu trên ma trận?', o: ['Hàng Q, phía trên đường chéo', 'Hàng 8, phía dưới đường chéo', 'Cột Q, phía dưới đường chéo (offsuit)', 'Trên đường chéo'], a: 2, e: 'Offsuit nằm phía dưới đường chéo: cột của lá cao (Q), hàng của lá thấp (8).' } }
]},

{ id: 'r1', name: 'Đọc ma trận 13×13', vi: 'Nền tảng', mk: '▦', lessons: [
 { id: 'r01', t: 'Cấu trúc ma trận 13×13', lvl: 1, body: `
<p>Mọi starting hand trong Hold'em được gom thành <b>169 loại hand</b> và xếp vào một lưới 13×13. Thứ tự hàng và cột giống nhau: A, K, Q, J, T, 9 … 2.</p>
<ul><li><b>Đường chéo</b> (từ AA ở góc trên trái tới 22 ở góc dưới phải): 13 <b>pocket pair</b>.</li><li><b>Phía trên đường chéo</b>: 78 hand <b>suited</b> (đồng chất), ký hiệu chữ <b>s</b> – ví dụ AKs, T9s.</li><li><b>Phía dưới đường chéo</b>: 78 hand <b>offsuit</b> (khác chất), ký hiệu chữ <b>o</b> – ví dụ AKo, T9o.</li></ul>
<p>Cách tìm nhanh một hand: lá cao chọn <b>hàng</b>, lá thấp chọn <b>cột</b> nếu là suited; ngược lại nếu là offsuit. Vì vậy AKs nằm ngay cạnh AA (hàng A, cột K) còn AKo nằm ngay dưới AA (hàng K, cột A).</p>
[[RG:22+|Chỉ các pocket pair – nằm đúng trên đường chéo]]
<div class="ex"><b>Mẹo nhớ:</b> càng lên trên – trái càng mạnh. Góc dưới phải là vùng hand yếu nhất (72o, 32o…). Một range “đẹp” thường có hình tam giác lan dần từ góc trên trái.</div>`,
  q: { q: 'Hand T9s nằm ở vùng nào của ma trận?', o: ['Trên đường chéo', 'Dưới đường chéo', 'Trên đường chéo chính', 'Ở hàng cuối cùng'], a: 0, e: 'Mọi hand suited nằm phía trên đường chéo; offsuit nằm phía dưới; pocket pair nằm trên đường chéo.' } },
 { id: 'r02', t: 'Combo: vì sao một ô không bằng một ô', lvl: 1, body: `
<p>Mỗi ô trong ma trận đại diện cho một số <b>combo</b> (tổ hợp lá bài cụ thể) khác nhau:</p>
<ul><li><b>Pocket pair: 6 combo</b> (4 lá chọn 2) – ví dụ A♠A♥, A♠A♦…</li><li><b>Suited: 4 combo</b> – một combo cho mỗi chất.</li><li><b>Offsuit: 12 combo</b> – 4 × 3 cách ghép khác chất.</li></ul>
<p>Tổng: 13 × 6 + 78 × 4 + 78 × 12 = <b>1.326 combo</b>. Một hand không đôi như AK có tổng 16 combo (4 suited + 12 offsuit).</p>
<div class="ex"><b>Hệ quả quan trọng:</b> nhìn ma trận, vùng offsuit trông “nhỏ” nhưng chiếm gấp 3 lần số combo của vùng suited cùng kích thước. Thêm cả hàng A2o–A9o vào range (8 ô) là thêm 96 combo ≈ 7,2% – nhiều hơn toàn bộ pocket pair 22–99 (48 combo).</div>
<p>Khi so sánh hai range, luôn đếm bằng combo hoặc phần trăm combo – đừng đếm số ô.</p>`,
  q: { q: 'Range {AA, AKs, AKo} có bao nhiêu combo?', o: ['3', '16', '22', '26'], a: 2, e: 'AA = 6, AKs = 4, AKo = 12 → 22 combo.' } },
 { id: 'r03', t: 'Phần trăm range và ký hiệu range', lvl: 1, body: `
<p><b>% range</b> = số combo trong range ÷ 1.326. Ví dụ range 13,9% của UTG (40bb, 9-max) ≈ 184 combo.</p>
<p>Ký hiệu chuẩn để viết range ngắn gọn:</p>
<ul><li><b>77+</b> = 77, 88, 99, TT, JJ, QQ, KK, AA.</li><li><b>A9s+</b> = A9s, ATs, AJs, AQs, AKs (giữ lá A, tăng lá thứ hai tới sát A).</li><li><b>KTo+</b> = KTo, KJo, KQo.</li><li><b>55-22</b> = 55, 44, 33, 22.</li><li><b>T9s@50</b> = T9s ở tần suất 50% (dùng cho chiến lược trộn).</li></ul>
[[RG:77+, A9s+, KTs+, QTs+, JTs, AJo+, KQo|77+, A9s+, KTs+, QTs+, JTs, AJo+, KQo = 140 combo ≈ 10,6%]]
<div class="ex">Bạn có thể gõ ký hiệu này trực tiếp trong <b>Equity Calculator</b> (mục Công cụ phân tích) để tính equity của hand với một range.</div>`,
  q: { q: 'Ký hiệu “A9s+” gồm những hand nào?', o: ['A9s, A8s … A2s', 'A9s, ATs, AJs, AQs, AKs', 'A9s và A9o', 'Mọi hand có lá A'], a: 1, e: 'Dấu + giữ lá cao (A) và tăng lá thứ hai cho tới sát lá cao: A9s, ATs, AJs, AQs, AKs.' } },
 { id: 'r04', t: 'Màu sắc, tần suất và ô chia màu', lvl: 2, body: `
<p>Trong Range Matrix của app, mỗi ô được tô theo hành động: <b>Open/Raise</b>, <b>Call</b>, <b>3-Bet</b>, <b>All-in</b>, phần còn lại là <b>Fold</b>. Một ô có thể <b>chia nhiều màu</b>: đó là <b>chiến lược trộn</b> (mixed strategy).</p>
<ul><li><b>Ô một màu (pure):</b> luôn làm một hành động – ví dụ AA luôn 3-bet từ BB.</li><li><b>Ô chia màu:</b> ví dụ 60% call / 40% 3-bet – hand nằm ở “biên” giữa hai hành động, EV các hành động gần bằng nhau.</li><li><b>Ô mờ một phần:</b> hand chỉ được chơi ở tần suất thấp, phần còn lại fold.</li></ul>
[[MX:9max-40-BB-vs-BTN]]
<div class="ex"><b>Cách đọc thực tế:</b> hand ở biên (chia màu) là nơi bạn có thể điều chỉnh theo đối thủ mà không mất nhiều EV. Hand ở lõi (một màu đậm) là nơi cần chơi đúng tuyệt đối.</div>
<p class="mute small">Lưu ý: các chart trong app là dữ liệu huấn luyện minh họa, xây dựng theo nguyên tắc GTO tournament – không phải output solver.</p>`,
  q: { q: 'Một ô chia 50% call / 50% 3-bet cho thấy điều gì?', o: ['Hand rất yếu', 'Hai hành động có EV gần bằng nhau', 'Chart bị lỗi', 'Phải luôn chọn hành động hung hăng'], a: 1, e: 'Chiến lược trộn xuất hiện khi EV các hành động gần như bằng nhau; trộn giúp range cân bằng, khó bị khai thác.' } }
]},
{ id: 'r2', name: 'Range mở pot (RFI)', vi: 'Open theo vị trí', mk: '♠', lessons: [
 { id: 'r05', t: 'Độ rộng range theo vị trí', lvl: 1, body: `
<p><b>RFI (Raise First In)</b> là range bạn mở pot khi mọi người trước bạn đã fold. Nguyên tắc: <b>càng ít người phía sau, range càng rộng</b> – vì xác suất có người cầm hand mạnh phía sau giảm và bạn được chơi có vị trí nhiều hơn.</p>
<table class="t"><thead><tr><th>Vị trí (9-max, 40bb)</th><th class="r">Range open</th></tr></thead><tbody>
<tr><td>UTG</td><td class="r">13,9%</td></tr><tr><td>UTG+1</td><td class="r">15,4%</td></tr><tr><td>UTG+2</td><td class="r">16,9%</td></tr><tr><td>LJ</td><td class="r">18,9%</td></tr><tr><td>HJ</td><td class="r">22,1%</td></tr><tr><td>CO</td><td class="r">27,9%</td></tr><tr><td>BTN</td><td class="r">43,0%</td></tr><tr><td>SB</td><td class="r">46,2%</td></tr></tbody></table>
<p>Bước nhảy lớn nhất là từ CO sang BTN: BTN luôn có vị trí postflop và chỉ còn 2 người (SB, BB) phía sau.</p>
[[MX:9max-40-UTG-rfi]]
[[MX:9max-40-BTN-rfi]]
<div class="ex"><b>8-max:</b> mỗi vị trí có ít người phía sau hơn 9-max một người, nên range rộng hơn một chút ở cùng tên vị trí.</div>`,
  q: { q: 'Vì sao range open ở BTN rộng hơn UTG rất nhiều?', o: ['BTN được chia bài sau', 'Chỉ còn 2 người phía sau và BTN có vị trí postflop', 'BTN có nhiều chip hơn', 'Luật bắt buộc'], a: 1, e: 'Ít người phía sau → ít khả năng gặp hand mạnh; thêm vào đó BTN hành động sau cùng ở mọi street postflop.' } },
 { id: 'r06', t: 'Hình dạng range: hand nào được thêm trước?', lvl: 2, body: `
<p>Khi range mở rộng từ UTG tới BTN, hand không được thêm ngẫu nhiên mà theo <b>playability</b> (khả năng chơi tốt postflop) và <b>equity</b>:</p>
<ul><li><b>Pocket pair</b>: gần như mọi vị trí đều open hầu hết pair (giá trị set-mining và showdown).</li><li><b>Ax suited</b>: được ưu tiên rất sớm – có flush draw mạnh nhất, wheel draw (A5s–A2s) và chặn AA/AK của đối thủ.</li><li><b>Broadway suited</b> (KQs, KJs, QJs…), sau đó <b>suited connector</b> (T9s, 98s, 87s).</li><li><b>Offsuit</b> được thêm muộn hơn và chủ yếu là broadway (KJo, QJo) – offsuit mất khoảng 3–4% equity so với suited cùng lá và khó chơi postflop hơn.</li></ul>
[[MX:9max-40-CO-rfi]]
<div class="ex"><b>Bài tập:</b> mở tab Range Matrix → So sánh, đặt UTG và BTN cạnh nhau. Bạn sẽ thấy phần “thêm vào” của BTN gần như là toàn bộ suited còn lại và broadway offsuit.</div>`,
  q: { q: 'Giữa A5s và A9o, hand nào thường xuất hiện trong range open sớm hơn?', o: ['A9o', 'A5s', 'Cả hai như nhau', 'Không hand nào'], a: 1, e: 'A5s có flush draw, wheel draw và blocker – playability tốt hơn A9o vốn hay bị dominate.' } },
 { id: 'r07', t: 'Stack depth: 40bb → 30bb → 25bb → 20bb → 12bb', lvl: 2, body: `
<p>Trong tournament, độ sâu stack thay đổi hình dạng range rõ rệt:</p>
<ul><li><b>40bb:</b> open nhỏ (≈2,2bb), range có nhiều suited connector vì còn chơi postflop được.</li><li><b>25bb:</b> open ≈2bb, range hơi hẹp hơn; khi bị 3-bet thường là all-in hoặc fold, nên hand cần <b>equity all-in tốt</b> (pair, Ax) được ưu tiên hơn hand thuần playability.</li><li><b>30bb:</b> vùng chuyển tiếp – open ≈2,1bb, range gần với 40bb nhưng bớt hand yếu offsuit; 3-bet vẫn là 3-bet thường (chưa all-in), ít bluff hơn.</li><li><b>20bb:</b> open ≈2bb (min-raise); 3-bet gần như luôn là <b>all-in</b>, các blind reshove rộng; flat call hẹp lại vì SPR thấp.</li><li><b>12bb:</b> <b>push/fold</b> – không còn open nhỏ. Range shove: UTG ≈ 10,9%, CO ≈ 22,9%, BTN ≈ 32,8%, SB ≈ 48,9%.</li></ul>
[[MX:9max-12-BTN-rfi]]
<div class="ex">Ở 12bb, hand như K5s hay Q8o có thể vào range shove từ BTN/SB vì <b>fold equity</b> cộng với pot ban đầu 2,5bb (có BB ante) đủ bù cho lúc bị call.</div>`,
  q: { q: 'Ở stack 12bb, chiến lược mở pot chuẩn là gì?', o: ['Open 2,2bb rồi chơi postflop', 'Limp', 'Push/Fold (all-in hoặc fold)', 'Chỉ chơi AA'], a: 2, e: 'Với 12bb, open nhỏ rồi fold trước all-in mất quá nhiều stack; push/fold đơn giản và có EV tốt hơn.' } },
 { id: 'r08', t: 'Small Blind và BB ante', lvl: 3, body: `
<p>Với <b>BB ante</b> (BB trả ante cho cả bàn), pot ban đầu là 0,5 + 1 + 1 = <b>2,5bb</b>. Tiền chết nhiều làm range mở pot ở các vị trí cuối rộng hơn cash game.</p>
<ul><li><b>SB open ≈ 46%</b> (40bb): chỉ còn 1 người phía sau, nhưng SB chơi <b>không vị trí</b> postflop nên range có nhiều hand mạnh, ít hand rác hơn BTN tỷ lệ thuận.</li><li>SB thường dùng sizing lớn hơn (≈2,5–3bb) để BB không có pot odds quá đẹp.</li><li>Ở 12bb, SB shove tới ≈ 49% – range rộng nhất bàn.</li></ul>
[[MX:9max-40-SB-rfi]]
<div class="ex">BB ante làm mọi steal có lợi hơn: lấy được 2,5bb mỗi lần mọi người fold là rất đáng kể so với stack 20–40bb.</div>`,
  q: { q: 'Với BB ante 1bb, pot ban đầu trước khi ai hành động là bao nhiêu?', o: ['1,5bb', '2bb', '2,5bb', '3bb'], a: 2, e: 'SB 0,5 + BB 1 + ante 1 = 2,5bb.' } }
]},
{ id: 'r3', name: 'Range phòng thủ', vi: 'Call, 3-bet, fold', mk: '♥', lessons: [
 { id: 'r09', t: 'Phòng thủ BB: pot odds quyết định độ rộng', lvl: 2, body: `
<p>BB đã bỏ 1bb + 1bb ante vào pot nên có <b>pot odds rất tốt</b>. Ví dụ BTN open 2,2bb (40bb):</p>
<ul><li>Pot hiện tại: 0,5 + 1 + 1 + 2,2 = 4,7bb. BB cần call thêm 1,2bb.</li><li>Equity cần: 1,2 ÷ (4,7 + 1,2) ≈ <b>20%</b>.</li></ul>
<p>Vì vậy range phòng thủ của BB vs BTN rất rộng: ≈ 54% call + 10% 3-bet. Vs UTG thì hẹp hơn nhiều (≈ 29% call + 5% 3-bet) vì range UTG mạnh hơn.</p>
[[MX:9max-40-BB-vs-BTN]]
[[MX:9max-40-BB-vs-UTG]]
<div class="ex"><b>Lưu ý:</b> equity 20% chưa đủ – hand còn phải <b>hiện thực hóa equity</b> khi chơi không vị trí. Hand offsuit rời rạc (J3o, T2o) thường fold dù equity thô vượt 20%.</div>`,
  q: { q: 'BTN open 2,2bb, BB ante 1bb. BB cần khoảng bao nhiêu equity để call?', o: ['≈ 20%', '≈ 33%', '≈ 40%', '≈ 50%'], a: 0, e: 'Pot 4,7bb, cần call 1,2bb → 1,2 / 5,9 ≈ 20%.' } },
 { id: 'r10', t: '3-bet: linear, polarized và merged', lvl: 3, body: `
<p>Hình dạng range 3-bet trên ma trận cho biết chiến lược:</p>
<ul><li><b>Linear (tuyến tính):</b> 3-bet các hand mạnh nhất từ trên xuống (QQ+, AK, AQ…). Dùng khi đối thủ hay call 3-bet – bạn muốn value.</li><li><b>Polarized (phân cực):</b> 3-bet hand rất mạnh + một nhóm bluff (A5s–A2s, K9s…), còn hand trung bình thì <b>call</b>. Phổ biến ở BB vs open muộn với stack sâu.</li><li><b>Merged:</b> gần linear nhưng có thêm hand trung bình mạnh (ATs, KQs, 99) – dùng khi đối thủ fold nhiều với hand yếu.</li></ul>
[[MX:9max-40-BB-vs-CO]]
<div class="ex">Ở 25bb, “3-bet” thường là <b>all-in</b> – range trở nên linear hơn vì không còn chỗ cho bluff nhỏ; hand cần equity khi bị call.</div>`,
  q: { q: 'Range 3-bet gồm QQ+, AK và A5s–A2s, còn TT–JJ thì call. Đây là kiểu range nào?', o: ['Linear', 'Polarized', 'Merged', 'Capped'], a: 1, e: 'Hand rất mạnh + bluff có blocker, hand trung bình đi vào range call → polarized.' } },
 { id: 'r11', t: 'Đối mặt 3-bet: 4-bet all-in, call hay fold', lvl: 3, body: `
<p>Khi bạn open và bị 3-bet ở 40bb, lựa chọn thường là <b>all-in, call hoặc fold</b>. Range tiếp tục phụ thuộc vị trí của người 3-bet và của bạn:</p>
<ul><li>CO bị BTN 3-bet: ≈ 5,8% all-in + 8,5% call.</li><li>BTN bị BB 3-bet: ≈ 8,9% all-in + 10,6% call – rộng hơn vì range BB 3-bet vs BTN rộng.</li></ul>
<p><b>MDF (Minimum Defense Frequency)</b> cho biết nếu bạn fold quá nhiều, đối thủ 3-bet bluff với mọi hand đều có lãi. Bạn không cần đạt MDF tuyệt đối preflop, nhưng fold 80–90% range open là dấu hiệu bị khai thác.</p>
[[MX:9max-40-BTN-vs3b-BB]]
<div class="ex">Hand all-in tốt nhất khi bị 3-bet: pair lớn, AK, AQ và một ít Ax suited (blocker + equity). Hand call tốt: pair trung bình, broadway suited có vị trí.</div>`,
  q: { q: 'Vì sao BTN tiếp tục rộng hơn CO khi bị 3-bet?', o: ['BTN có bài tốt hơn', 'Range 3-bet của BB vs BTN rộng hơn, nên BTN cần bảo vệ nhiều hơn', 'BTN không mất gì khi call', 'Luật giải đấu'], a: 1, e: 'Đối thủ 3-bet rộng (nhiều bluff) → bạn cần tiếp tục với nhiều hand hơn để không bị khai thác.' } },
 { id: 'r12', t: 'Range call all-in (push/fold)', lvl: 2, body: `
<p>Khi đối thủ shove 12bb, bạn chỉ có <b>call hoặc fold</b>. Range call luôn <b>hẹp hơn range shove</b> vì người shove có fold equity, còn người call thì không.</p>
<ul><li>BB call vs BTN shove 12bb: ≈ 24,8%.</li><li>BB call vs SB shove: ≈ 37,1% (range SB rất rộng).</li><li>BB call vs UTG shove: ≈ 11,1%.</li></ul>
[[MX:9max-12-BB-vs-BTN]]
<p>Cách tính: lấy pot odds → equity cần; tìm các hand có equity vs range shove ≥ mức đó. Với BB ante, BB thường chỉ cần ≈ 40–45% equity vs range shove.</p>
<div class="ex">Ở bubble và bàn chung kết, ICM làm range call <b>hẹp hơn nữa</b> (risk premium) – xem bài “ICM thu hẹp range”.</div>`,
  q: { q: 'Vì sao range call all-in hẹp hơn range shove ở cùng spot?', o: ['Người call có ít chip hơn', 'Người shove có thêm fold equity, người call thì không', 'Vì luật', 'Vì call tốn ít chip hơn'], a: 1, e: 'Shove có lãi một phần nhờ đối thủ fold; người call chỉ thắng bằng equity khi showdown.' } }
]},
{ id: 'r4', name: 'Phân tích range nâng cao', vi: 'Thành phần, equity, blocker', mk: '♣', lessons: [
 { id: 'r13', t: 'Thành phần range (range composition)', lvl: 2, body: `
<p>Đừng chỉ nhìn % range – hãy nhìn range <b>làm từ gì</b>. Tab Range Matrix trong app tách range thành các nhóm: pocket pair, Ax suited, broadway suited, suited connector, Ax offsuit, broadway offsuit, hand khác.</p>
<ul><li>Range nhiều <b>pair + broadway</b>: mạnh trên board cao (A, K, Q).</li><li>Range nhiều <b>suited connector</b>: mạnh trên board thấp, kết nối.</li><li>Range nhiều <b>offsuit</b>: dễ bị dominate, khó hiện thực hóa equity.</li></ul>
[[MX:9max-40-HJ-rfi]]
<div class="ex"><b>Bài tập:</b> trong Range Matrix, mở một chart rồi xem bảng “Thành phần range”. Thử đoán trước tỷ lệ suited trước khi nhìn số.</div>`,
  q: { q: 'Range có nhiều suited connector sẽ đánh trúng tốt nhất board nào?', o: ['A-K-2 rainbow', 'K-K-3', '8-7-6 hai chất', 'A-A-Q'], a: 2, e: 'Suited connector tạo straight, two pair và draw trên board thấp kết nối.' } },
 { id: 'r14', t: 'Range vs range equity', lvl: 3, body: `
<p><b>Equity của range</b> là trung bình equity của mọi combo trong range khi đấu với range đối thủ. Đây là thước đo “ai mạnh hơn” trước khi có board.</p>
<ul><li>Range UTG open vs range BB call: UTG có lợi thế đáng kể (range mạnh và hẹp hơn).</li><li>Range BTN open vs BB call: chênh lệch nhỏ hơn – BTN rộng hơn nhiều.</li></ul>
<p>Trong app, Range Matrix → Tổng quan có nút tính <b>range vs range equity</b> bằng mô phỏng Monte Carlo.</p>
<div class="ex">Equity range cao hơn không có nghĩa bạn thắng nhiều tiền hơn ở mọi board – còn phụ thuộc <b>vị trí</b> và <b>range advantage trên từng board</b> (Module 5).</div>`,
  q: { q: 'Range equity đo điều gì?', o: ['Equity của hand bạn đang cầm', 'Trung bình equity của mọi combo trong range vs range đối thủ', 'Số combo trong range', 'Tỷ lệ fold của đối thủ'], a: 1, e: 'Range equity là trung bình có trọng số (theo combo) của equity từng hand trong range so với range đối thủ.' } },
 { id: 'r15', t: 'Blocker và removal effect', lvl: 3, body: `
<p>Lá bạn cầm <b>loại bỏ combo</b> khỏi range đối thủ. Ví dụ:</p>
<ul><li>Bạn cầm A♠ → AA của đối thủ chỉ còn <b>3 combo</b> (thay vì 6), AK còn <b>12 combo</b> (thay vì 16).</li><li>Bạn cầm K♥Q♥ → KK còn 3, QQ còn 3, AK còn 12, AQ còn 12.</li></ul>
<p>Đây là lý do <b>A5s</b> là hand 3-bet bluff / 4-bet bluff kinh điển: lá A giảm khả năng đối thủ có AA/AK (hand sẽ call), còn 5s vẫn có equity khi bị call (wheel, flush).</p>
[[RG:A5s, A4s, A3s, A2s|Ax suited thấp – nhóm bluff có blocker phổ biến]]
<div class="ex">Blocker chỉ là yếu tố phụ: chỉ dùng để chọn giữa các hand ở <b>biên</b> range, không biến hand yếu thành hand mạnh.</div>`,
  q: { q: 'Bạn cầm A♠. Đối thủ còn bao nhiêu combo AK?', o: ['16', '12', '9', '6'], a: 1, e: 'Còn 3 lá A × 4 lá K = 12 combo.' } },
 { id: 'r16', t: 'Range capped, uncapped và condensed', lvl: 3, body: `
<ul><li><b>Capped (bị giới hạn trên):</b> range không chứa hand mạnh nhất. Ví dụ BB chỉ call (không 3-bet) vs UTG → thường không có AA, KK, AK (đã 3-bet). Range call bị cap.</li><li><b>Uncapped:</b> range vẫn chứa hand mạnh nhất – range của người open/3-bet.</li><li><b>Condensed (dồn vào giữa):</b> range call gồm chủ yếu hand trung bình, ít hand rất mạnh và ít hand rất yếu.</li></ul>
[[MX:9max-40-BTN-vs-CO]]
<div class="ex">Người có range uncapped có thể <b>bet lớn/overbet</b> trên board có lợi, vì đối thủ bị cap không thể có nut hand để phản công.</div>`,
  q: { q: 'Range flat call (không 3-bet) vs UTG thường là:', o: ['Uncapped', 'Capped', 'Polarized', 'Rỗng'], a: 1, e: 'Hand mạnh nhất (AA, KK, AK) chủ yếu đi vào range 3-bet, nên range call bị giới hạn trên.' } }
]},
{ id: 'r5', name: 'Range trên board', vi: 'Postflop qua lăng kính range', mk: '♦', lessons: [
 { id: 'r17', t: 'Range đánh trúng board như thế nào', lvl: 2, body: `
<p>Khi flop ra, mỗi combo trong range rơi vào một nhóm: <b>set/two pair+</b>, <b>overpair</b>, <b>top pair</b>, <b>middle/bottom pair</b>, <b>draw mạnh</b>, <b>air</b>. Tỷ lệ các nhóm cho biết range nào “hợp” board hơn.</p>
<ul><li>Board <b>A-K-x</b>: range người open có nhiều Ax, Kx, AA, KK → mạnh hơn hẳn range BB.</li><li>Board <b>7-6-5</b>: range BB call có nhiều 76, 65, 87, 54s, set nhỏ → BB mạnh lên.</li></ul>
<p>Tab <b>Range Matrix → Range trên board</b> cho phép chọn flop và xem chính xác từng nhóm cho cả hai range.</p>
<div class="ex"><b>Bài tập:</b> chọn cặp BTN vs BB, thử flop K-7-2 rainbow rồi 8-7-6 hai chất. So sánh tỷ lệ “two pair+” của hai bên.</div>`,
  q: { q: 'Trên flop 7-6-5, range nào thường được lợi?', o: ['Range UTG open', 'Range BB call', 'Như nhau', 'Không xác định được'], a: 1, e: 'Range BB call nhiều suited connector và pair nhỏ – trúng straight, two pair, set nhiều hơn.' } },
 { id: 'r18', t: 'Range advantage và nut advantage', lvl: 3, body: `
<ul><li><b>Range advantage:</b> range của bạn có <b>equity trung bình</b> cao hơn trên board này.</li><li><b>Nut advantage:</b> range của bạn có <b>nhiều combo hand rất mạnh</b> (set, straight, two pair) hơn.</li></ul>
<p>Hai khái niệm có thể tách rời: trên A-7-2, người open có range advantage (nhiều Ax); trên J-T-9, người open có thể vẫn nhỉnh equity nhưng BB có nhiều nut hơn (KQ, Q8s, T9s, 99…).</p>
<div class="ex"><b>Hệ quả cho sizing:</b> range advantage → bet nhỏ, tần suất cao; nut advantage → bet lớn/overbet với range phân cực. Không có cả hai → check nhiều.</div>`,
  q: { q: 'Bạn có nut advantage rõ rệt trên một board. Sizing hợp lý thường là:', o: ['Bet nhỏ 25% với mọi hand', 'Bet lớn/overbet với range phân cực', 'Luôn check', 'Min-bet'], a: 1, e: 'Có nhiều nut hơn cho phép bạn đặt áp lực lớn; đối thủ không đủ hand mạnh để phản công.' } },
 { id: 'r19', t: 'Thu hẹp range qua từng street', lvl: 3, body: `
<p>Mỗi hành động loại bớt combo khỏi range đối thủ:</p>
<ol><li><b>Preflop:</b> BB call vs BTN → range ≈ 54% (không có phần lớn hand mạnh nhất vì đã 3-bet).</li><li><b>Flop check-call:</b> loại air không draw; giữ pair, draw, một ít float.</li><li><b>Turn check-call:</b> loại draw yếu, pair yếu; range dồn về top pair, draw mạnh, hand slowplay.</li><li><b>River:</b> range đã rất hẹp – đếm combo cụ thể để quyết định value bet / bluff catch.</li></ol>
<div class="ex">Thói quen tốt: sau mỗi street, tự hỏi “hand nào trong range của họ <b>không</b> làm hành động này?” và loại chúng ra khỏi ma trận trong đầu.</div>`,
  q: { q: 'Đối thủ check-call flop A-8-3 rainbow. Nhóm hand nào thường bị loại khỏi range họ?', o: ['Ax', 'Pocket pair 99–KK', 'Air không có draw như J4o', '8x'], a: 2, e: 'Air không pair không draw hiếm khi call flop – nó bị loại; pair và Ax vẫn ở lại.' } }
]},
{ id: 'r6', name: 'Range trong tournament', vi: 'ICM và điều chỉnh', mk: '★', lessons: [
 { id: 'r20', t: 'ICM thu hẹp range', lvl: 3, body: `
<p>Gần bubble và ở bàn chung kết, chip bạn thua có giá trị cao hơn chip bạn thắng (ICM). Hệ quả trên ma trận:</p>
<ul><li><b>Range call all-in thu hẹp mạnh</b> – có thể cần thêm 5–15% equity so với chip EV (risk premium).</li><li><b>Range shove thu hẹp ít hơn</b> – vì vẫn có fold equity, và đối thủ cũng phải call chặt hơn.</li><li><b>Big stack</b> được nới range tấn công; <b>stack trung bình</b> bị siết nhất.</li></ul>
<div class="ex">Ví dụ: hand như A9o call shove 12bb ở đầu giải có thể là call chuẩn, nhưng trên bubble với stack trung bình thì thường là fold.</div>`,
  q: { q: 'Trên money bubble, range nào bị ICM thu hẹp mạnh nhất?', o: ['Range shove của big stack', 'Range call all-in của stack trung bình', 'Range open của BTN', 'Range limp'], a: 1, e: 'Người call không có fold equity và stack trung bình chịu risk premium cao nhất.' } },
 { id: 'r21', t: 'Điều chỉnh range theo đối thủ', lvl: 3, body: `
<p>Chart GTO là điểm xuất phát. Khi có thông tin về đối thủ, bạn <b>dịch chuyển biên range</b> – không thay đổi lõi:</p>
<ul><li>Đối thủ <b>fold quá nhiều trước 3-bet</b> → thêm 3-bet bluff ở biên (Ax suited, K9s).</li><li>Đối thủ <b>call 3-bet quá nhiều</b> → bỏ bluff, 3-bet linear hơn (thêm value như AJs, TT).</li><li>BB <b>phòng thủ quá chặt</b> → BTN/SB open rộng hơn.</li><li>Người shove <b>quá rộng</b> → nới range call theo pot odds.</li></ul>
<div class="ex">Quy tắc an toàn: điều chỉnh từ hand ở biên (ô chia màu) trước; chỉ thay đổi lớn khi có đủ mẫu quan sát.</div>`,
  q: { q: 'Đối thủ gần như không bao giờ fold trước 3-bet. Bạn nên:', o: ['3-bet bluff nhiều hơn', '3-bet linear hơn, bỏ bớt bluff', 'Ngừng 3-bet hoàn toàn', 'Chỉ limp'], a: 1, e: 'Bluff mất giá trị khi đối thủ không fold; 3-bet để lấy value với range mạnh hơn.' } },
 { id: 'r22', t: 'Cách học thuộc và luyện range hiệu quả', lvl: 1, body: `
<ol><li><b>Học điểm neo:</b> nhớ hand yếu nhất ở mỗi nhóm (ví dụ BTN 40bb: offsuit thấp nhất mỗi hàng). Phần còn lại suy ra từ hình dạng.</li><li><b>Học theo cặp đối xứng:</b> UTG RFI ↔ BB vs UTG; BTN RFI ↔ BB vs BTN.</li><li><b>Luyện hand ở biên:</b> Range Trainer ưu tiên các hand khó, ô chia màu.</li><li><b>Bài đọc range:</b> tab Range Matrix → Bài đọc: tô range từ trí nhớ rồi chấm điểm.</li><li><b>Ôn hàng ngày:</b> Daily Challenge gồm tình huống range, câu hỏi kiến thức và đếm combo.</li></ol>
<div class="ex">Mục tiêu thực tế: thuộc chắc 8 chart RFI 40bb, 4 chart phòng thủ BB và push/fold 12bb trước khi học các chart khác.</div>`,
  q: { q: 'Cách hiệu quả nhất để luyện range lâu dài là:', o: ['Đọc lại chart thật nhiều lần', 'Luyện chủ động các hand ở biên và tự tô range từ trí nhớ', 'Chỉ học hand mạnh', 'Học thuộc mọi chart cùng lúc'], a: 1, e: 'Chủ động nhớ lại (active recall) và tập trung vào hand biên mang lại tiến bộ nhanh nhất.' } }
]}
];
const LES_BY = Object.fromEntries(LESSON_SRC.flatMap(m => m.lessons).map(l => [l.id, l]));
const TRACKS = [['beg', 'Beginner', 'Cơ bản – làm quen và đọc được range'], ['int', 'Intermediate', 'Trung cấp – phân tích và vận dụng range']];
const MODULES = [
  ['b1', 'beg', 'Làm quen ma trận', 'Range là gì, combo, ký hiệu', '▦', ['b01', 'r01', 'r02', 'r03', 'r04']],
  ['b2', 'beg', 'Range mở pot cơ bản', 'Đọc chart, vị trí, stack', '♠', ['b02', 'r05', 'r06', 'r07']],
  ['b3', 'beg', 'Phòng thủ cơ bản', 'BB defense, call all-in, cách học', '♥', ['r09', 'r12', 'r22']],
  ['i1', 'int', '3-bet và SB nâng cao', 'Linear, polarized, đối mặt 3-bet', '♣', ['r08', 'r10', 'r11']],
  ['i2', 'int', 'Phân tích range', 'Thành phần, equity, blocker, capped', '◆', ['r13', 'r14', 'r15', 'r16']],
  ['i3', 'int', 'Range trên board', 'Range & nut advantage, thu hẹp range', '♦', ['r17', 'r18', 'r19']],
  ['i4', 'int', 'Range trong tournament', 'ICM, điều chỉnh theo đối thủ', '★', ['r20', 'r21']]
].map(([id, track, name, vi, mk, ids]) => ({ id, track, name, vi, mk, lessons: ids.map(x => ({ ...LES_BY[x], lvl: track === 'beg' ? 1 : 2 })) }));
const ALL_LESSONS = MODULES.flatMap(m => m.lessons.map(l => ({ ...l, mod: m.id, track: m.track })));
