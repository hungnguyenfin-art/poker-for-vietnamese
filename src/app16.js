/* News – Nhà vô địch: chỉ lấy từ web chính thức của CLB */
const CH_CHECKED = '2026-12-02';
const CH_CP = `2026-09-20|155796|CenterP Mini DeepStack - GTD 30 Entries|3330|ĐÀO QUANG THỌ||31000
2026-09-21|155805|CenterP Mini DeepStack - GTD 30 Entries|3330|NGUYỄN VĂN NAM|VN|29500
2026-09-22|155814|CenterP Mini DeepStack - GTD 30 Entries|3330|NGUYỄN ĐỨC NHẬT||28000
2026-09-24|155671|CPM WARM - UP HIGH ROLLER - GTD 2B|22000|WU CHENGSHAN|CN|800000
2026-09-24|155674|CPM MINI DEEPSTACK - GTD 120M|3300|WU CHUN WAI|HK|49500
2026-09-24|155676|CPM MINI HIGH ROLLER - GTD 200M|11000|LÊ THỊ DUNG||190000
2026-09-25|155681|CPM HIGH ROLLER EAGLE WINGS - GTD1.5B|33000|PHẠM TRƯỜNG THƯ||461000
2026-09-25|155684|CPM MINI DEEPSTACK - GTD 120M|3300|Trần Anh Dũng||65000
2026-09-25|155686|CPM MINI HIGH ROLLER - GTD 200M|11000|KOSTITSYN ANDREI|RU|160000
2026-09-26|155692|CPM MEGA STACK - GTD 1B|8800|KANG SUNGU|KR|290000
2026-09-26|155821|CPM KICK OFF - FINAL DAY|5500|FENG YANG||812900
2026-09-26|155726|CPM MINI DEEPSTACK - GTD 120M|3300|PHÙNG VĂN ĐẠT||69000
2026-09-26|155727|CPM MINI HIGH ROLLER - GTD 200M|11000|NGUYỄN MINH ĐỨC|VN|172000
2026-09-27|155575|CPM HIGH ROLLER EAGLE TALON - GTD 2B|44000|WANG YUNFENG|CN|680000
2026-09-27|155724|CPM HIGH ROLLER EAGLE EYES DAY 2 - GTD 2B|33000|SOLOVEV ALEKSEI|RU|980000
2026-09-27|155578|CPM MINI DEEPSTACK - GTD 120M|3300|NGUYỄN VĂN HOÀ|VN|58000
2026-09-27|155580|CPM MINI HIGHROLLER - GTD 200M|11000|ĐẶNG TRUNG HIẾU|VN|140000
2026-09-28|155649|CPM TWILIGHT - GTD 500M|5500|NGUYỄN THỊ DUNG||137000
2026-09-28|155651|CPM HIGH ROLLER EAGLE FURY - GTD 1B - LIVE|33000|Đỗ Anh Tài|VN|382700
2026-09-28|155653|CPM MINI DEEPSTACK - GTD 120M|3300|NGUYỄN XUÂN PHƯƠNG||53000
2026-09-28|155655|CPM MINI HIGHROLLER - GTD 200M|11000|LÊ XUÂN HÙNG|VN|120500
2026-09-29|155826|CPM MEGA STACK II|4500|NGUYỄN TUẤN ANH||114700
2026-09-29|155661|CPM HIGH ROLLER EAGLE LEGACY LIVE STREAM - GTD 2B|44000|WANG CHEN||663600
2026-09-29|155662|CPM CHAMPIONSHIP DAY 2 LIVE STREAM|9900|CHEN GUANGWU N||1290000
2026-09-29|155663|CPM MINI DEEPSTACK - GTD 120M|3300|CHOI YEONJOON|KR|82700
2026-09-29|155665|CPM MINI HIGHROLLER - GTD 200M|11000|ĐẶNG TRUNG HIẾU|VN|168100
2026-09-30|155589|CPM SKY HORIZON - GTD 500M|5500|LÊ VIỆT ANH|VN|145000
2026-09-30|155590|CPM HIGH ROLLER THUNDER - GTD 1B|33000|VŨ TÁ NHẤT||380000
2026-09-30|155592|CPM MINI DEEPSTACK - GTD 120M|3300|SEO MINGI|KR|69500
2026-09-30|155594|CPM MINI HIGHROLLER - GTD 200M|11000|XIE JIAJUN|CN|154500
2026-10-01|155598|CPM SKY FALL - GTD 600M|6600|NGUYỄN QUANG SƠN|VN|225000
2026-10-01|155602|CPM MINI DEEPSTACK - GTD 120M|3300|VŨ ĐỨC NAM||71800
2026-10-01|155603|CPM MINI HIGHROLLER - GTD 200M|11000|NGUYỄN VĂN KHỞI||161400
2026-10-02|155608|CPM ULTRA STACK I - GTD 600M|6600|LI HAOYANG|CN|210000
2026-10-02|155735|CPM Mini DeepStack - GTD 120M|3300|Nguyễn Khắc Tú||77800
2026-10-02|155613|CPM MINI HIGHROLLER - GTD 200M|11000|ĐINH HOÀI MINH|VN|167900
2026-10-03|155624|CPM MINI DEEPSTACK - GTD 120M|3300|NGUYỄN MINH TUẤN||80000
2026-10-04|155701|#49 CPM ULTRA STACK II - GTD 1B|11000|NGUYỄN MINH SÁNG|VN|434100
2026-10-04|155704|#51 CPM MINI DEEPSTACK - GTD 120M|3300|FAN XINCHEN|CN|83000
2026-10-04|155705|#52 CPM MINI HIGHROLLER - GTD 200M|11000|NGUYỄN VĂN DẦN|VN|177000
2026-10-05|155731|#54 CPM CLOSER - GTD 600M|6600|MENG DINGPENG N||256000
2026-10-05|155703|#50 CPM HIGH ROLLER EAGLE NEST D2 - GTD 4B|44000|NGUYỄN VĂN CHIẾN||1120000
2026-10-05|155702|CPM MAIN EVENT FINAL TABLE|18700|LI ZHONGXIAN||2900000
2026-10-05|155734|#55 CPM HIGH ROLLER THE FINAL SOAR - GTD 1B|22000|ĐÀO VĂN LUÂN||540000
2026-10-05|155611|#56 CPM MINI DEEPSTACK - GTD 120M|3300|LU SIYAO|CN|69500
2026-10-05|155736|#57 CPM MINI HIGHROLLER - GTD 160M|11000|NGUYỄN THÁI QUANG||188000
2026-10-07|155833|CenterP MAIN EVENT - GTD 80 Entries|5550|Phạm Quang Dũng||173000
2026-10-07|155837|CenterP Mini DeepStack - GTD 30 Entries|3330|LÊ VĂN HIẾU|VN|37500
2026-10-09|155849|CenterP MAIN EVENT 8.8 - GTD 80 Entries|8880|NGUYỄN VĂN PHƯƠNG|VN|290000
2026-10-09|155855|CenterP Mini DeepStack - GTD 30 Entries|3330|VŨ VĂN HUY||32000
2026-10-10|155863|CenterP Mini DeepStack - GTD 30 Entries|3330|NGUYỄN TRỌNG SÁNG|VN|29500
2026-10-11|155868|CENTER-P MAIN EVENT 6.6 LIVE STREAM - GTD 80 Entries|6660|CHỬ THẾ DÂN||220000
2026-10-11|155872|CenterP Mini DeepStack - GTD 30 Entries|3330|NGUYỄN THỊ THU HIỀN||44500
2026-10-12|155881|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|HÀ NGỌC THẮNG|VN|36500
2026-10-13|155889|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|KIM SANGMUK||28500
2026-10-14|155897|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|TRẦN NGỌC HÀ TRUNG||28000
2026-10-15|155904|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|VŨ VĂN HUY||28000
2026-10-16|155914|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|ĐÀO QUANG THỌ||29500
2026-10-17|155922|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN MINH TUẤN||34500
2026-10-18|155930|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN MINH ĐỨC|VN|32000
2026-10-19|155938|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|PHẠM ĐỨC HẠNH|VN|30000
2026-10-20|155946|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|CHU VIẾT HƯNG|VN|28000
2026-10-21|155954|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|ĐÀO QUANG ĐỨC ANH||34500
2026-10-22|155962|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|ZHU WANGHUA||43000
2026-10-23|155967|CenterP MAIN EVENT 4.5 - GTD 80 Entries LIVE STREAM|4550|JIN CHENGHUI||170000
2026-10-23|155970|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|KIM DUKHUN|KR|35000
2026-10-24|155977|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|KONDO TSUBASA||39000
2026-10-25|155984|CENTER-P MAIN EVENT 4.5 - GTD 80 Entries|4550|Cẩn Trung Hiếu||116000
2026-10-25|155987|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|CHU VIẾT HƯNG|VN|29500
2026-10-26|155995|CPM MINI HIGHROLLER - GTD 30 ENTRIES|5550|NGUYỄN QUANG SƠN|VN|55000
2026-10-27|155990|CENTER-P SUPER BOOSTED D2 – GTD 2B|8880|NGUYỄN THANH LONG||420000
2026-10-27|156003|CENTER-P MINI HIGHROLLER - GTD 30 ENTRIES|3330|XIE YUPENG||38500
2026-10-30|156029|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|HOÀNG SƠN||29500
2026-10-31|156037|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|HOÀNG SƠN||27500
2026-11-01|156045|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|LÊ NGỌC SỬ|VN|28500
2026-11-02|156053|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|PHẠM QUANG TUẤN|VN|32000
2026-11-03|156058|CenterP MAIN EVENT 4.5 - GTD 80 ENTRIES|4550|THÀNH VĂN CHUNG||110000
2026-11-03|156061|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|LEE BYEONGHUI||38500
2026-11-04|156069|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN TRỌNG HUÂN|VN|35000
2026-11-05|156074|CENTER-P MAIN EVENT 4.5 - GTD 80 Entries|4550|TAN KENG YONG||153000
2026-11-05|156077|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|LÊ THỊ HƯƠNG||48500
2026-11-06|156087|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|PHẠM MINH ĐỨC||40500
2026-11-07|156095|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN TIẾN ĐẠT||36500
2026-11-08|156103|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|HOÀNG SƠN||50000
2026-11-09|156111|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|KHÚC NGỌC THÀNH||41000
2026-11-10|156115|CENTER-P MAIN EVENT 6.6 LIVE STREAM - GTD 80 Entries|6660|MAO QITING||238000
2026-11-10|156119|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|KHIẾU XUÂN PHÚ||60000
2026-11-11|156127|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN NGỌC THỊNH||55000
2026-11-12|156135|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|TRẦN VĂN THANH||38000
2026-11-13|156143|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|LƯƠNG MINH NGỌC||48000
2026-11-14|156148|CenterP MAIN EVENT 4.5 - GTD 80 Entries|4550|TRẦN QUỐC ĐẠT||118000
2026-11-14|156151|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN SỸ NHÂN|VN|47500
2026-11-15|156159|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN TIẾN ĐẠT||53000
2026-11-16|156164|CenterP MAIN EVENT 6.6 - GTD 80 Entries|6660|LIU CHUN CHIEH||210000
2026-11-16|156167|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN VĂN KHỎE|VN|54000
2026-11-17|156175|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|PHẠM DUY HIỆP|VN|59000
2026-11-18|156172|CenterP SUPER BOOSTED D1 - GTD 2B|4550|NGUYỄN TIẾN ĐẠT||370000
2026-11-18|156183|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN SỸ NHÂN|VN|36000
2026-11-19|156191|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|LÊ VĂN DŨNG||37500
2026-11-20|156199|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|YANG SEN|CN|39000
2026-11-21|156207|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|TRẦN QUỐC ĐẠT||54000
2026-11-22|156215|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|LÊ VIỆT ANH||42200
2026-11-23|156223|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN TIẾN ĐẠT||52000
2026-11-24|156231|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|LEE JANGHUN||42000
2026-11-25|156239|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|NGUYỄN TIẾN ĐẠT||50000
2026-11-26|156247|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|PHẠM THÀNH NHÂN||53500
2026-11-27|156255|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|LÊ VIỆT HÙNG|VN|54500
2026-11-28|156263|CPM MINI HIGHROLLER - GTD 30 ENTRIES|3330|SHIN HYUNGKOOK|KR|60000`;
const CH_AR = `2026-10-25|315086|ARENA SOFTOPENING|1220|NGUYEN DUC HIEU|VN|92500
2026-10-25|315088|THE GLADIATOR DASH (25% ITM)|976|NGHIEM HOANG KHOI|VN|7400
2026-10-27|315098|MARS BATTLEGROUND|854|NGUYEN THE HAI|VN|24500
2026-10-28|315104|MERCURY SPEEDWAY|1220|NGUYEN QUOC HUY|VN|27300
2026-10-28|315107|THE GLADIATOR DASH (25% ITM)|1220|KHONG MANH TOAN||7900
2026-10-28|315109|ARENA NIGHT (25% ITM)|976|GIANG TRUNG HIEU|VN|4000
2026-10-29|315112|THE GLADIATOR DASH (25% ITM)|1220|NGUYEN DUC TUAN||7900
2026-10-29|315114|ARENA NIGHT (25% ITM)|976|VU PHUONG MAI|VN|5700
2026-10-30|315117|THE GLADIATOR DASH (25% ITM)|1220|BUI DUY LINH||7900
2026-10-31|315123|SATURN CHRONICLES|1220|NGUYEN HUY HOAN|VN|27070
2026-10-31|315125|THE GLADIATOR DASH (25% ITM)|1220|NGUYEN VAN THUY|VN|7900
2026-11-01|315128|SOLINVICTUS|976|LE DUC QUANG|VN|28004
2026-11-01|315130|THE GLADIATOR DASH (25% ITM)|1220|NGUYEN VAN CHIEN|VN|7900
2026-11-01|315133|ARENA NIGHT (25% ITM)|976|TO VAN CUONG|VN|5648
2026-11-22|315641|ARENA OF GLORY MULTIDAY - DAY 2|1220|NGUYEN MINH HIEN|VN|161000`;
/* Quads: trang series QPC Circuit 2026 (entries, GTD) – quadspoker.vn */
const QPC_URL = 'https://quadspoker.vn/series/qpc-circuit-2026';
const CH_QD = `2026-10-12|#3 Megastack Turbo|Liang Yuan|73|110000
2026-10-12|#5 Mini High Roller - Cronus Encore|Wei Chuan|64|200000
2026-10-12|#6 Evening Storm 8-max|Cheung Chung Ping Gary|55|50000
2026-10-13|#2 High Roller - Warm-up Final|Pal Singh Laksh|192|1000000
2026-10-13|#7 Circuit Heater|Nguyễn Văn Bằng|119|500000
2026-10-13|#9 Megastack Turbo|Wang Longfei|74|110000
2026-10-13|#11 Mini High Roller - Cronus Encore|Li Xiaoli|85|200000
2026-10-14|#13 Circuit Monsterstack|Nguyễn Văn Phương|145|600000
2026-10-14|#14 High Roller - Legacy|Cao Văn Sơn|71|1500000
2026-10-14|#8 High Roller - Golden Wings Final|Tan Tang|140|1500000
2026-10-14|#15 Megastack Turbo|Nguyễn Phương Sáng|58|110000
2026-10-14|#16 NLH Deepstack Turbo - 20% ITM|Tiwatt Kiatsermsuk|16|0
2026-10-14|#17 Mini High Roller - Cronus Encore|Đỗ Đức Khánh|84|200000
2026-10-15|#1 BLASTOFF - Final Day|Hoàng Văn Lãm|2398|6000000
2026-10-15|#21 Megastack Turbo|Choi Yeongmin|146|110000
2026-10-15|#22 NLH Deepstack Turbo - 20% ITM|Fukushima Yoshito|20|0
2026-10-15|#23 Mini High Roller - Cronus Encore|Tang Chao|98|200000
2026-10-15|#24 Evening Storm 8-max|Du Sanzhu|100|50000
2026-10-16|#25 Circuit Genesis|Phạm Minh Vương|128|400000
2026-10-16|#20 High Roller - Grand Prix Final|Ling Hao|166|1000000
2026-10-16|#59 High Roller - Surprise|Đặng Anh Tuấn|122|1000000
2026-10-16|#26 Megastack Turbo|Qian Dongkun|82|110000
2026-10-16|#28 Mini High Roller - Cronus Encore|Nguyễn Phương Chi|75|200000
2026-10-16|#29 Evening Storm 8-max|Trần Hồng Hiếu|120|50000
2026-10-17|#19 Circuit Signature - Final|Trần Thanh Khoa|1234|6000000
2026-10-17|#32 Megastack Turbo|Kim Changgil|225|110000
2026-10-17|#33 NLH Deepstack Turbo - 20% ITM|Long Nguyễn|29|0
2026-10-17|#34 Mini High Roller - Cronus Encore|Zhao Fangwei|165|200000
2026-10-17|#35 Evening Storm 8-max|Phong Than Nguyen|91|50000
2026-10-18|#31 Quads Star Challenge - Final|Phạm Quang Huy|102|2500000
2026-10-18|#37 High Roller - Single Day|Roman Altynikov|107|1000000
2026-10-18|#38 Megastack Turbo|Ahn Ji Hwan|92|110000
2026-10-18|#40 Mini High Roller - Cronus Encore|Ling Hao|74|200000
2026-10-18|#41 Evening Storm 8-max|Nguyễn Quốc Hưng|72|50000
2026-10-19|#42 Circuit Premium|Lộc Quốc Khánh|156|600000
2026-10-19|#43 Megastack Turbo|Bascaran Elmo Mariathasan|70|110000
2026-10-19|#45 Mini High Roller - Cronus Encore|Li Haoyang|47|200000
2026-10-19|#46 Evening Storm 8-max|Wu Qiyan|69|50000
2026-10-20|#48 High Roller - Express|Tan Tang|247|1000000
2026-10-20|#49 Megastack Turbo|Dư Đăng Tuấn Anh|50|110000
2026-10-20|#51 Mini High Roller - Cronus Encore|Hai Shien Tan|77|200000
2026-10-20|#52 Evening Storm 8-max|Wu Qiyan|42|50000
2026-10-21|#30 QPC Circuit - MAIN EVENT - Final|Zuo Fangwei|1583|10000000
2026-10-21|#47 Circuit Imperial - Final|Saranwich Nilsinthop|611|2000000
2026-10-21|#54 High Roller - The Closer|Bùi Mạnh Cường|100|2000000
2026-10-21|#55 Megastack Turbo|Li Haoyang|63|110000
2026-10-21|#57 Mini High Roller - Cronus Encore|Park Gisang|87|200000`;
/* Grand Poker Hanoi: bài News trên grandpokerhanoi.com (prize pool, buy-in) */
const GP_N = 'https://grandpokerhanoi.com/news/';
const GP_A1 = GP_N + 'grand-poker-opening-series-day-1-grand-opening-event-draws-496-entries-across-two-flights-as-three-champions-are-crowned';
const GP_A2 = GP_N + 'grand-poker-opening-series-day-2-grand-opening-event-reaches-1157-entries-as-four-more-champions-are-crowned';
const GP_A3 = GP_N + 'grand-poker-opening-series-day-3-luu-xuan-truong-wins-grand-opening-event-as-the-inaugural-series-concludes-successfully';
const CH_GP = [
  ['2026-11-13', 'High Roller First Edition', 0, 'Ye Zheng Qiao', 1550000, 0, GP_A1],
  ['2026-11-13', 'Mini High Roller', 0, 'Nguyễn Vũ Long', 268800, 0, GP_A1],
  ['2026-11-13', 'Turbo – NLH', 0, 'Lê Văn Hiếu', 0, 0, GP_A1],
  ['2026-11-14', 'High Roller Special', 16500, 'Nguyễn Hữu Vinh', 1170000, 0, GP_A2],
  ['2026-11-14', 'Friday Challenge', 5500, 'Ngô Thái Hiệp', 500000, 0, GP_A2],
  ['2026-11-14', 'Mini High Roller', 8800, 'Phạm Đức Hiếu', 353280, 0, GP_A2],
  ['2026-11-14', 'Turbo – NLH (20% ITM)', 2300, 'Jung Wooyoung', 67200, 0, GP_A2],
  ['2026-11-15', 'Grand Opening Event', 3400, 'Lưu Xuân Trường', 3330000, 1157, GP_A3],
  ['2026-11-15', 'Saturday Deepstack', 6600, 'Phạm Quang Văn', 835200, 0, GP_A3],
  ['2026-11-15', 'Super Deepstack (20% ITM)', 2300, 'Vũ Hoài Nam', 100000, 0, GP_A3],
  ['2026-11-15', 'Mini High Roller', 8800, 'Hoàng Xuân Tú', 307200, 0, GP_A3],
  ['2026-11-15', 'Turbo – NLH (20% ITM)', 2300, 'Đặng Anh Dương Đức', 63360, 0, GP_A3]
];
const CH_RP = `2026-12-01|#14 - RPT HAPPY NIGHT (25% ITM)|2300|NGUYỄN TUẤN NGHĨA|76800|40|RPT V - Grand Final
2026-12-01|#13 - RPT RELAX EVENT (25% ITM)|1800|NGUYỄN XUÂN DŨNG|92160|64|RPT V - Grand Final
2026-12-01|#12 - RPT MINI HIGH ROLLER|11000|LÊ PHƯỚC LỘC|355200|37|RPT V - Grand Final
2026-12-01|#11 - RPT MINI DEEPSTACK (25% ITM)|4500|NGUYỄN VĂN TIẾN|195840|51|RPT V - Grand Final
2026-12-01|#10 - RPT DEEPSTACK TURBO|2300|JIANG YIHAO|71040|37|RPT V - Grand Final
2026-12-01|#8 - RPT HIGH ROLLER DEEPSTACK|33000|VINAY BOOB|2880000|100|RPT V - Grand Final
2026-12-01|#2 - RPT HIGH ROLLER OPENER - FINAL DAY|22000|GU SHICHENG|4492800|234|RPT V - Grand Final
2026-11-30|#7 - RPT HAPPY NIGHT (25% ITM)|2300|NGUYỄN CHÍ THÀNH|49920|26|RPT V - Grand Final
2026-11-30|#6 - RPT RELAX EVENT (25% ITM)|1800|BOONTANES APIWAT|158400|110|RPT V - Grand Final
2026-11-30|#5 - RPT MINI HIGH ROLLER|11000|SAGRERA LOPEZ JAVIER|316800|33|RPT V - Grand Final
2026-11-30|#4 - RPT MINI DEEPSTACK (25% ITM)|4500|NGUYỄN HỮU QUỲNH|157440|41|RPT V - Grand Final
2026-11-30|#3 - RPT DEEPSTACK TURBO|2300|VŨ HOÀI NAM|90240|47|RPT V - Grand Final
2026-10-27|R - TUESDAY KNIGHT|1220|NGUYỄN NHƯ QUÂN|97000|69|
2026-09-22|RPT MAIN EVENT - FINAL TABLE - LIVE|27500|KIM YONGJU|23037500||RPT Championship IV
2026-09-22|#73 - RPT HIGH ROLLER SPECIAL - FINAL DAY - LIVE|55000|NGUYỄN VĂN CHIẾN|6790000|140|RPT Championship IV
2026-09-22|#82 - RPT MINI DEEPSTACK (25% ITM)|4500|JOSE ROBERTO|322040|83|RPT Championship IV
2026-09-22|#81 - RPT DEEPSTACK TURBO|2300|TRẦN VĂN QUÂN|58200|29|RPT Championship IV
2026-09-22|#79 - RPT THANK YOU|8800|YANG SEN|1823600|235|RPT Championship IV
2026-09-22|#85 - RPT HAPPY NIGHT (25% ITM)|2300|LÊ PHƯỚC LỘC|46560|24|RPT Championship IV
2026-09-22|#84 - RPT RELAX EVENT (25% ITM)|1800|TRẦN NGỌC ĐIỂN|93120|64|RPT Championship IV
2026-09-22|#80 - RPT LAST CHANCE HIGH ROLLER|33000|LÊ ĐỨC DƯƠNG|1775100|61|RPT Championship IV
2026-09-21|RPT MAIN EVENT - DAY 2 - LIVE|27500|HOÀNG ĐỨC ANH|23037500||RPT Championship IV
2026-09-21|#76 - RPT MINI HIGH ROLLER|11000|NGUYỄN THÁI QUANG|339500|35|RPT Championship IV
2026-09-21|#75 - RPT MINI DEEPSTACK (25% ITM)|4500|NGUYỄN CHÍ THÀNH|232800|60|RPT Championship IV
2026-09-21|#72 - RPT ULTRA STACK|11000|HO KOON LEONG|2968200|306|RPT Championship IV
2026-09-21|#74 - RPT DEEPSTACK TURBO|2300|NGUYỄN HÙNG GIANG|58200|22|RPT Championship IV
2026-09-21|#78 - RPT HAPPY NIGHT (25% ITM)|2300|PHẠM LONG VŨ|40740|21|RPT Championship IV
2026-09-21|#77 - RPT RELAX EVENT (25% ITM)|1800|PHẠM VĂN TUẤN|88755|61|RPT Championship IV
2026-09-20|#67 - RPT DEEPSTACK TURBO|2300|YU XINLEI|87300|45|RPT Championship IV
2026-09-20|#69 - RPT MINI HIGH ROLLER|11000|WOON BAO SHENG|320100|33|RPT Championship IV
2026-09-20|#68 - RPT MINI DEEPSTACK (25% ITM)|4500|TRỊNH QUỐC TRỊ|275480|71|RPT Championship IV
2026-09-20|#70 - RPT RELAX EVENT (25% ITM)|1800|LI HUANGHUA|87300|60|RPT Championship IV
2026-09-20|#66 - NO LIMIT HOLDEM (8-MAX)|11000|GEORGIOU CHARALAMBOU|727500|75|RPT Championship IV
2026-09-19|#53 - RPT HIGH ROLLER MEGASTACK - FINAL DAY|77000|TANG WANTAO|4956700|73|RPT Championship IV
2026-09-19|#60 - RPT HIGH ROLLER CLUB|55000|NGUYỄN QUANG HUY|2716000|56|RPT Championship IV
2026-09-19|#61 - RPT DEEPSTACK TURBO|2300|PHẠM HOÀNG NAM|81480|42|RPT Championship IV
2026-09-19|#62 - RPT MINI DEEPSTACK (25% ITM)|4500|DƯƠNG NGỌC TÂN|368600|95|RPT Championship IV
2026-09-19|#63 - RPT MINI HIGH ROLLER|11000|GOLOBORODKO ALEKSANDR|523800|54|RPT Championship IV
2026-09-19|#64 - RPT RELAX EVENT (25% ITM)|1800|NORODOM RINDRA|149865|103|RPT Championship IV
2026-09-19|#65 - RPT HAPPY NIGHT (25% ITM)|2300|GAJRIA NEERAJ GULSHAN|79540|41|RPT Championship IV
2026-09-18|#30 - RPT CHAMPIONSHIP - FINAL DAY - LIVE|22000|CHEN RAORAO|15229000|81|RPT Championship IV
2026-09-18|#57 - RPT RELAX EVENT (25% ITM)|1800|ĐẶNG ĐÌNH ĐỨC|152775|105|
2026-09-18|#58 - RPT HAPPY NIGHT (25% ITM)|2300|NGUYỄN KHÔI|73720|38|RPT Championship IV
2026-09-18|#52 - RPT BILLIONAIRE MAKER|8800|LÊ ĐÌNH THỊNH|2258160|291|RPT Championship IV
2026-09-18|#54 - RPT DEEPSTACK TURBO|2300|NGUYỄN MẠNH TOÀN|60140|31|RPT Championship IV
2026-09-18|#55 - RPT MINI DEEPSTACK (25% ITM)|4500|LÊ ĐỨC DƯƠNG|453960|117|RPT Championship IV
2026-09-18|#56 - RPT MINI HIGH ROLLER|11000|PHẠM LONG VŨ|950600|98|RPT Championship IV
2026-09-17|#48 - RPT MINI DEEPSTACK (25% ITM)|4500|NGUYỄN HÙNG GIANG|259960|67|RPT Championship IV
2026-09-17|#46 - RPT HIGH ROLLER TIGER SINGLE DAY|33000|VONGSOUNTHON|1222200|42|RPT Championship IV
2026-09-17|#51 - RPT HAPPY NIGHT (25% ITM)|2300|NGUYỄN XUÂN ĐỨC|48500|25|RPT Championship IV
2026-09-17|#45 - RPT THURSDAY DUKE|6600|ZHENG CHENG|925380|159|RPT Championship IV
2026-09-17|#47 - RPT DEEPSTACK TURBO|2300|SIN JAEHUN|67900|35|RPT Championship IV
2026-09-17|#49 - RPT MINI HIGH ROLLER|11000|ĐINH QUYẾT|436500|45|RPT Championship IV
2026-09-17|#50 - RPT RELAX EVENT (25% ITM)|1800|TAN WUI KWANG|104760|72|RPT Championship IV
2026-09-16|#32 - RPT SUPER STAR CHALLENGE - FINAL DAY|109000|NGUYỄN QUANG HIẾU|7663000|79|RPT Championship IV
2026-09-16|#43 - RPT RELAX EVENT (25% ITM)|1800|ĐÀM VĂN BẰNG|119310|82|RPT Championship IV
2026-09-16|#42 - RPT MINI HIGH ROLLER|11000|BÙI QUANG VŨ|805100|83|RPT Championship IV
2026-09-16|#44 - RPT HAPPY NIGHT (25% ITM)|2300|NGUYỄN ĐỨC SƠN|52380|27|RPT Championship IV
2026-09-16|#40 - RPT DEEPSTACK TURBO|2300|TRỊNH QUỐC TRỊ|64020|33|RPT Championship IV
2026-09-16|#39 - RPT HIGH ROLLER ULTRA STACK|44000|PATNI KUNAL|3142800|81|RPT Championship IV
2026-09-16|#38 - RPT WEDNESDAY CASTLE|6600|ZHUKOV ALEKSEI|1082520|186|RPT Championship IV
2026-09-16|#41 - RPT MINI DEEPSTACK (25% ITM)|4500|KORNKRIT|322040|83|RPT Championship IV
2026-09-15|#37 - RPT HAPPY NIGHT (25% ITM)|2300|YANG SEN|42680|22|
2026-09-15|#36 - RPT RELAX EVENT (25% ITM)|1800|SINGHVI SIDDARTH|69840|48|RPT Championship IV
2026-09-15|#33 - RPT DEEPSTACK TURBO|2300|HE SHIHAO|81480|42|RPT Championship IV
2026-09-15|#34 - RPT MINI DEEPSTACK (25% ITM)|4500|ABBASOV KHAYAL|279360|72|RPT Championship IV
2026-09-15|#31 - RPT TUESDAY KNIGHT|6600|GAO QINRONG|1257120|216|RPT Championship IV
2026-09-15|#35 - RPT MINI HIGH ROLLER|11000|PERFILEV OSTAP|892400|92|RPT Championship IV
2026-09-15|#15 - RPT MINI MAIN EVENT - FINAL DAY|11000|VŨ TÁ NHẤT|10029800|107|RPT Championship IV
2026-09-14|#29 - RPT HAPPY NIGHT (25% ITM)|2300|ZOTOV VIACHESLAV|34920|18|RPT Championship IV
2026-09-14|#28 - RPT RELAX EVENT (25% ITM)|1800|JENHATAKARNKIJ KITTITATH|49470|34|RPT Championship IV
2026-09-14|#27 - RPT MINI HIGH ROLLER|11000|ZHANG YIJIAN|320100|33|RPT Championship IV
2026-09-14|#25 - RPT DEEPSTACK TURBO|2300|SUZUKI AKIRA|65960|34|RPT Championship IV
2026-09-14|#24 - RPT HIGH ROLLER SINGLE DAY|33000|ZHOU LEDONG|1193100|41|RPT Championship IV
2026-09-14|#23 - RPT MONDAY BARON|5500|LÊ ĐỨC DƯƠNG|611100|126|RPT Championship IV
2026-09-14|#17 - RPT SUPER HIGH ROLLER - FINAL DAY - LIVE|66000|SHARMA NISHANT KISHANLAL|2910000|50|RPT Championship IV
2026-09-13|#22 - RPT HAPPY NIGHT (25% ITM)|2300|PERFILEV OSTAP|60140|31|
2026-09-13|#21 - RPT RELAX EVENT (25% ITM)|1800|HOÀNG PHI HỒNG|94575|65|
2026-09-13|#20 - RPT MINI HIGH ROLLER|11000|KANG YOUNGMIN|669300|69|
2026-09-13|#19 - RPT MINI DEEPSTACK|4500|NGUYỄN ĐÌNH MINH|225040|58|
2026-09-13|#18 - RPT DEEPSTACK TURBO|2300|NGUYỄN TUẤN TÚ|85360|44|RPT Championship IV
2026-09-13|#16 - RPT SUNDAY MARQUESS|5500|VŨ ĐỨC TRUNG|708100|146|
2026-09-13|#1 - RPT OPENER EVENT - FINAL DAY|6600|NGUYỄN PHI VŨ|9207240|159|RPT Championship IV
2026-09-12|#14 - RPT HAPPY NIGHT (25% ITM)|2300|NGUYỄN ANH ĐỨC|40740|21|RPT Championship IV
2026-09-12|#13 - RPT RELAX EVENT (25% ITM)|1800|ZHOU BIN|84390|58|RPT Championship IV
2026-09-12|#12 - RPT MINI HIGH ROLLER|11000|VONGSOUNTHON|552900|57|RPT Championship IV
2026-09-12|#11 - RPT MINI DEEPSTACK (25% ITM)|4500|PANG HUAJUN|155200|40|RPT Championship IV
2026-09-12|#10 - RPT DEEPSTACK TURBO|2300|VI VĂN XUÂN|124160|64|RPT Championship IV
2026-09-12|#9 - NO LIMIT HOLDEM (8-MAX)|6600|LUO WEI|133860|23|RPT Championship IV
2026-09-12|#8 - RPT HIGH ROLLER DEEPSTACK|33000|AGRAWAL ARJUN PULAK|2007900|69|RPT Championship IV
2026-09-12|#2 - RPT HIGH ROLLER OPENER - FINAL TABLE LIVE|22000|SEOK JAEMOON|4345600|224|RPT Championship IV
2026-09-11|#7 - RPT HAPPY NIGHT (25% ITM)|2300|NGUYỄN ĐỨC SƠN|40740|21|
2026-09-11|#6 - RPT RELAX EVENT (25% ITM)|1800|KIM ĐÌNH CHUNG|75660|52|
2026-09-11|#5 - RPT MINI HIGH ROLLER|11000|KIM SOON CHUL|514100|53|
2026-09-11|#4 - RPT MINI DEEPSTACK (25% ITM)|4500|BÙI TUẤN HIỆP|131920|34|
2026-09-08|R - BILLIONAIRE MAKER (8-MAX)|6660|TRẦN MẠNH HÙNG|663480|114|`;
/* Mỗi dòng: {c, d, n, b(nghìn VND), w, cc, pz(nghìn VND), pool, gtd, e, url, series} */
const CHAMPS = [];
CH_CP.split('\n').forEach(l => { const [d, id, n, b, w, cc, pz] = l.split('|'); CHAMPS.push({ c: 'cp', d, n, b: +b, w, cc, pz: +pz, e: 0, url: `https://centerpoker.vn/live/tour/gd%3A${id}?tab=payouts`, series: d >= '2026-09-24' && d <= '2026-10-05' && /^(#\d+ )?CPM/.test(n) ? 'CPM Season 4' : '' }); });
CH_AR.split('\n').forEach(l => { const [d, id, n, b, w, cc, pz] = l.split('|'); CHAMPS.push({ c: 'ar', d, n, b: +b, w, cc, pz: +pz, e: 0, url: `https://arenapoker.vn/live/tour/gd%3A${id}?tab=payouts`, series: /GLORY/.test(n) ? 'Arena of Glory' : '' }); });
CH_QD.split('\n').forEach(l => { const [d, n, w, e, g] = l.split('|'); CHAMPS.push({ c: 'qd', d, n, b: 0, w, cc: '', pz: 0, gtd: +g, e: +e, url: QPC_URL, series: 'QPC Circuit 2026' }); });
CH_RP.split('\n').forEach(l => { const [d, n, b, w, pool, e, series] = l.split('|'); CHAMPS.push({ c: 'rp', d, n: n.replace(/^R - /, ''), b: +b, w, cc: '', pz: 0, pool: +pool, e: +e, url: 'https://royal-poker.com/en/schedule?day=' + d, series }); });
CH_GP.forEach(([d, n, b, w, pool, e, url]) => CHAMPS.push({ c: 'gp', d, n, b, w, cc: '', pz: 0, pool, e, url, series: 'Grand Poker Opening Series' }));
CHAMPS.sort((a, b) => b.d.localeCompare(a.d));
const CH_NEWS = [
  { c: 'rp', d: '2026-12-01', t: 'RPT V Grand Final: Gu Shicheng vô địch #2 High Roller Opener (234 entries, prize pool 4.49B)', url: 'https://royal-poker.com/en/schedule?day=2026-12-01' },
  { c: 'qd', d: '2026-11-20', t: 'QPC Winter Pass – Stage 1: Trần Hồng Nghĩa đứng đầu (7.5 điểm), nhận vé Main Event 33M', url: 'https://quadspoker.vn/news/qpc-winter-pass-stage-1-final-results-stage-2-kicks-off' },
  { c: 'gp', d: '2026-11-15', t: 'Lưu Xuân Trường vô địch Grand Opening Event (1,157 entries, prize pool 3.33B)', url: GP_A3 },
  { c: 'gp', d: '2026-11-14', t: 'Opening Series Day 2: thêm 4 nhà vô địch được trao cúp', url: GP_A2 },
  { c: 'gp', d: '2026-11-13', t: 'Opening Series Day 1: 496 entries, 3 nhà vô địch đầu tiên', url: GP_A1 },
  { c: 'rp', d: '2026-09-22', t: 'Kim Yongju vô địch RPT Championship IV Main Event (prize pool 23.04B)', url: 'https://royal-poker.com/en/schedule?day=2026-09-22' },
  { c: 'qd', d: '2026-10-21', t: 'Zou Fangwei vô địch QPC Circuit 2026 Main Event (1,583 entries)', url: 'https://quadspoker.vn/news/qpc-circuit-main-event-2026' },
  { c: 'qd', d: '2026-10-19', t: 'Trần Thanh Khoa vô địch QPC Circuit Signature', url: 'https://quadspoker.vn/news/qpc-circuit-signature-champion' },
  { c: 'cp', d: '2026-10-05', t: 'CPM Season 4 khép lại: Li Zhongxian vô địch Main Event, nhận 2.9B', url: 'https://centerpoker.vn/live/tour/gd%3A155702?tab=payouts' }
];
CH_NEWS.sort((a, b) => b.d.localeCompare(a.d));
const CHV = { club: 'all', q: '', big: false, lim: 40 };
const chMoney = k => !k ? '—' : k >= 1e6 ? (k / 1e6).toFixed(k % 1e6 ? 2 : 0).replace(/\.?0+$/, '') + 'B' : (k >= 1000 ? (k / 1000).toFixed(1).replace(/\.0$/, '') + 'M' : k + 'K');
const chKey = w => w.normalize('NFC').toUpperCase().replace(/\s+/g, ' ').trim();
const chBig = r => r.b >= 5500 || (r.pool || 0) >= 1e6 || (r.gtd || 0) >= 1e6 || r.pz >= 300000 || r.e >= 500 || /MAIN EVENT/i.test(r.n);
function chStats(rows) {
  const by = {};
  rows.forEach(r => { const k = chKey(r.w); const o = by[k] || (by[k] = { w: r.w, n: 0, pz: 0, clubs: new Set(), last: '' }); o.n++; o.pz += r.pz || 0; o.clubs.add(r.c); if (r.d > o.last) o.last = r.d; });
  return Object.values(by).sort((a, b) => b.n - a.n || b.pz - a.pz);
}
PAGES['nha-vo-dich'] = {
  view() {
    const q = CHV.q.trim().toUpperCase();
    let rows = CHAMPS.filter(r => (CHV.club === 'all' || r.c === CHV.club) && (!CHV.big || chBig(r)) && (!q || chKey(r.w).includes(q) || r.n.toUpperCase().includes(q)));
    const st = chStats(rows), multi = st.filter(s => s.n > 1);
    const top = rows.filter(r => r.pz).sort((a, b) => b.pz - a.pz)[0];
    const per = Object.keys(HN_CLUBS).map(k => [k, CHAMPS.filter(r => r.c === k).length]).filter(x => x[1]);
    const mx = Math.max(1, ...per.map(x => x[1]));
    const news = CH_NEWS.filter(n => CHV.club === 'all' || n.c === CHV.club);
    const tag = c => `<span class="tag tg-${c}">${HN_CLUBS[c].short}</span>`;
    return `<div class="ph"><div><h1>News – Nhà vô địch</h1><p>Thống kê người vô địch các giải của CLB poker Hà Nội. Dữ liệu chỉ lấy từ web chính thức: centerpoker.vn, arenapoker.vn (bảng Payouts), quadspoker.vn (trang series & tin), grandpokerhanoi.com (News), royal-poker.com (Last Series Champions).</p></div></div>
<div class="row between" style="gap:10px;flex-wrap:wrap">
<div class="seg">${[['all', 'Tất cả'], ...Object.keys(HN_CLUBS).filter(k => k !== 'gl').map(k => [k, HN_CLUBS[k].short])].map(([k, l]) => `<button class="${CHV.club === k ? 'on' : ''}" data-a="chClub" data-k="${k}">${l}</button>`).join('')}</div>
<div class="row" style="gap:8px"><label class="small row" style="gap:6px"><input type="checkbox" data-a="chBig" ${CHV.big ? 'checked' : ''}> Chỉ giải lớn</label><input type="text" id="chq" placeholder="Tìm người chơi / giải…" value="${esc(CHV.q)}" style="max-width:220px"></div></div>
<div class="grid g4" style="margin-top:14px">
<div class="stat"><div class="k">Danh hiệu</div><div class="v">${rows.length}</div></div>
<div class="stat"><div class="k">Nhà vô địch khác nhau</div><div class="v">${st.length}</div></div>
<div class="stat"><div class="k">Vô địch ≥ 2 lần</div><div class="v">${multi.length}</div></div>
<div class="stat"><div class="k">Giải nhất cao nhất</div><div class="v">${top ? chMoney(top.pz) : '—'}</div><div class="s">${top ? esc(top.w) + ' · ' + esc(top.n) : ''}</div></div></div>
<div class="grid g2" style="margin-top:16px">
<section class="pan"><h2>Bảng xếp hạng danh hiệu</h2><p class="mute small" style="margin:2px 0 8px">Gộp theo tên hiển thị trên web CLB (tên trùng có thể là người khác nhau).</p>
<table class="t"><thead><tr><th>#</th><th>Người chơi</th><th class="r">Cúp</th><th class="r">Tiền nhất*</th><th>CLB</th></tr></thead><tbody>${st.slice(0, 10).map((s, i) => `<tr><td class="num">${i + 1}</td><td><b>${esc(s.w)}</b></td><td class="r num">${s.n}</td><td class="r num">${chMoney(s.pz)}</td><td>${[...s.clubs].map(tag).join(' ')}</td></tr>`).join('') || '<tr><td colspan="5" class="mute">Không có dữ liệu.</td></tr>'}</tbody></table>
<p class="mute small" style="margin-top:6px">* Tổng tiền giải nhất, chỉ tính các web có công bố (Center Poker, Arena).</p></section>
<section class="pan"><h2>Danh hiệu theo CLB</h2>${per.map(([k, n]) => `<div class="fq" style="grid-template-columns:110px minmax(0,1fr) 40px"><span>${HN_CLUBS[k].short}</span><div class="bar"><i style="width:${Math.round(n / mx * 100)}%;background:var(--gold)"></i></div><span class="n">${n}</span></div>`).join('')}
<h2 style="margin-top:16px">Tin vô địch mới</h2>${news.map(n => `<div class="row between" style="gap:8px;margin-top:8px;flex-wrap:nowrap;align-items:flex-start"><div class="small" style="flex:1">${tag(n.c)} <span class="mute">${hnFmt(n.d)}</span> · ${esc(n.t)}</div><a class="btn sm ghost" style="white-space:nowrap" href="${n.url}" target="_blank" rel="noopener">Đọc ↗</a></div>`).join('') || '<p class="mute small">Không có tin.</p>'}</section></div>
<section class="pan" style="margin-top:16px"><div class="row between"><h2>Danh sách nhà vô địch</h2><span class="mute small">${Math.min(rows.length, CHV.lim)}/${rows.length}</span></div>
<div class="tscroll"><table class="t"><thead><tr><th>Ngày</th><th>CLB</th><th>Giải</th><th>Nhà vô địch</th><th class="r">Buy-in</th><th class="r">Giải nhất</th><th class="r">Entries / Pool</th><th></th></tr></thead><tbody>${rows.slice(0, CHV.lim).map(r => `<tr><td class="num" style="white-space:nowrap">${hnFmt(r.d)}</td><td>${tag(r.c)}</td><td><b>${esc(r.n)}</b>${r.series ? `<div class="mute small">${esc(r.series)}</div>` : ''}</td><td>♛ <b>${esc(r.w)}</b>${r.cc ? ` <span class="mute small">${r.cc}</span>` : ''}</td><td class="r num">${chMoney(r.b)}</td><td class="r num">${chMoney(r.pz)}</td><td class="r num small">${[r.e ? r.e.toLocaleString('en') + ' entries' : '', r.pool ? 'pool ' + chMoney(r.pool) : '', r.gtd ? 'GTD ' + chMoney(r.gtd) : ''].filter(Boolean).join(' · ') || '—'}</td><td style="white-space:nowrap"><a class="small" href="${r.url}" target="_blank" rel="noopener">Nguồn ↗</a></td></tr>`).join('') || '<tr><td colspan="8" class="mute">Không có kết quả.</td></tr>'}</tbody></table></div>
${rows.length > CHV.lim ? `<button class="btn sm" style="margin-top:8px" data-a="chMore">Xem thêm</button>` : ''}</section>
<p class="note" style="margin-top:16px">Center Poker: các giải buy-in từ 3.3M (bảng Payouts trên centerpoker.vn, 20/09 – 28/11/2026). Arena: giải từ 854K trên arenapoker.vn. Quads: QPC Circuit 2026 (giải nhất không công bố, hiện GTD). Grand Poker: Opening Series 13–15/11/2026. Royal Poker: RPT Championship IV (12–22/09) và RPT V – Grand Final (từ 30/11), prize pool theo lịch trên royal-poker.com. Grand Loyal chưa đăng kết quả vô địch có thể đọc được trên grandloyal.vn nên chưa có trong bảng. Cập nhật ngày ${hnFmt(CH_CHECKED)}.</p>`;
  }
};
A.chClub = el => { CHV.club = el.dataset.k; CHV.lim = 40; rerender(); };
A.chBig = el => { CHV.big = el.checked; rerender(); };
A.chMore = () => { CHV.lim += 60; rerender(); };
document.addEventListener('input', e => { if (e.target.id === 'chq') { CHV.q = e.target.value; clearTimeout(CHV.t); CHV.t = setTimeout(() => { rerender(); const i = document.getElementById('chq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); } });
