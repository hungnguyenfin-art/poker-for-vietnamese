/* ===== GIẢI ĐẤU HÀ NỘI: Grand Loyal Poker Club & Quads Hanoi Poker Club ===== */
const HN_CHECKED = '2026-11-28';
const HN_CLUBS = {
  gl: { name: 'Grand Loyal Poker Club', short: 'Grand Loyal', addr: 'Tầng 2, tòa 146 Giảng Võ, phường Giảng Võ, Hà Nội', phone: '0869 583 586', hours: '', web: 'https://grandloyal.vn', fb: 'https://www.facebook.com/GrandLoyal/', yt: 'https://www.youtube.com/@grandloyalpokerclubofficial', map: 'https://www.google.com/maps/search/?api=1&query=146+Giang+Vo+Ha+Noi',
    notes: ['Đơn vị vận hành: Công ty CP Dịch vụ Du lịch Thể thao Loyal (MST 0109234870).', 'Lịch giải và series đăng tại grandloyal.vn.'] },
  qd: { name: 'Quads Hanoi Poker Club', short: 'Quads', addr: 'Tầng 2 – R6, Royal City, 72A Nguyễn Trãi, Thanh Xuân, Hà Nội', phone: '+84 98 588 2939', hours: 'Hằng ngày 10:00 – 22:00 (giải có thể kéo dài quá giờ)', web: 'https://quadspoker.vn', fb: 'https://www.facebook.com/quadspokerchampionship.vn/', ig: 'https://www.instagram.com/quadspokerchampionship/', yt: 'https://www.youtube.com/@quads.hanoipokerclub', map: 'https://www.google.com/maps/search/?api=1&query=R6+Royal+City+72A+Nguyen+Trai+Ha+Noi',
    notes: ['Có giải hằng ngày (Quads Weekly) và chuỗi Quads Poker Championship (QPC).', 'CLB chỉ nhận VND.'] },
  cp: { name: 'Center Poker Club', short: 'Center Poker', addr: '', phone: '', hours: '', web: 'https://centerpoker.vn/live/schedule?tab=week', fb: '', map: '',
    notes: ['Web centerpoker.vn hiện chưa công bố địa chỉ, hotline hay lịch thi đấu – trang chỉ giới thiệu hệ thống quản lý giải BeePoker của CLB.', 'App sẽ cập nhật khi web của CLB đăng lịch.'] }
,
  gp: { name: 'Grand Poker Hanoi', short: 'Grand Poker', addr: 'Grand Plaza Hotel, 117 Trần Duy Hưng, Cầu Giấy, Hà Nội', phone: '', hours: '', web: 'https://grandpokerhanoi.com', fb: '', map: '', notes: [] },
  ar: { name: 'Arena Poker Club', short: 'Arena', addr: '', phone: '', hours: '', web: 'https://arenapoker.vn/live/schedule?tab=week', fb: '', map: '', notes: [] }
};
/* Lịch theo ngày lấy từ web CLB: [giờ, số event, tên, buy-in (triệu ₫), GTD, đóng đăng ký muộn] */
const HN_DAYS = {
  qd: {
    '2026-11-28': [['10:00', '#41', 'Daily Megastack', 1.22, '100M', 'L9 · 15:05'], ['11:00', '#42', 'Quads Genesis (Live)', 2.885, '250M', 'L11 · 17:38'], ['12:00', '#43', 'Daily Express I', 1.525, '12.5M', 'L3 · 13:45'], ['13:45', '#44', 'Daily Express II', 1.83, '15M', 'L3 · 15:30'], ['15:00', '#45', 'Deepstack Turbo', 0.732, '60M', 'L10 · 19:45'], ['15:30', '#46', 'Daily Express III', 2.33, '20M', 'L3 · 17:15'], ['17:30', '#47', 'Cronus Superstack 8-Max', 2.33, '60M', 'L3 · 21:25'], ['21:30', '#48', 'Evening Storm 8-Max', 1.525, '12.5M', 'L4 · 23:40']],
    '2026-11-29': [['10:00', '#49', 'Daily Megastack', 1.22, '100M', 'L9 · 15:05'], ['11:00', '#50', 'Quads Kickstarter (Live)', 2.53, '220M', 'L11 · 17:38'], ['12:00', '#51', 'Daily Express I', 1.525, '12.5M', 'L3 · 13:45'], ['13:45', '#52', 'Daily Express II', 1.83, '15M', 'L3 · 15:30'], ['15:00', '#53', 'Deepstack Turbo', 0.732, '60M', 'L10 · 19:45'], ['15:30', '#54', 'Daily Express III', 2.33, '20M', 'L3 · 17:15'], ['17:30', '#55', 'Cronus Superstack 8-Max', 2.33, '60M', 'L3 · 21:25'], ['21:30', '#56', 'Evening Storm 8-Max', 1.525, '12.5M', 'L4 · 23:40']]
  },
  gl: {
    '2026-11-28': [['', 'S34', 'Mega Satellite – Weekend Special (10 in 1)', 1.2, '5.9M', ''], ['11:00', '#57', 'Weekend Special', 9.9, '800M', 'L12 · 17:00', { mins: 30, url: 'https://grandloyal.vn/tournaments?tourId=5065' }], ['12:00', '#39', 'Main Event – Day 2', 18.7, '16B', '', { mins: 45, url: 'https://grandloyal.vn/tournaments?tourId=5066' }], ['15:00', '#58', 'High Roller Firenado', 33, '3B', 'L15 · 01:10', { mins: 40, url: 'https://grandloyal.vn/tournaments?tourId=5067' }], ['15:30', '#59', 'Superstack (25% ITM)', 3.3, '120M', 'L10 · 19:33', { mins: 25, url: 'https://grandloyal.vn/tournaments?tourId=5068' }], ['17:30', '#60', 'Deepstack NLH (25% ITM)', 1.8, '50M', 'L9 · 21:10', { mins: 25, url: 'https://grandloyal.vn/tournaments?tourId=5069' }], ['18:30', '#61', 'Mini High Roller (15% ITM)', 11, '200M', 'L9 · 22:10', { mins: 25, url: 'https://grandloyal.vn/tournaments?tourId=5070' }], ['19:30', 'S35', 'Satellite – The Finale', 0.8, '1.3M', 'L8 · 21:25', { mins: 15, url: 'https://grandloyal.vn/tournaments?tourId=5071' }], ['21:00', '#62', 'Mini Deepstack (25% ITM)', 2.3, '20M', 'L7 · 23:20', { mins: 20, url: 'https://grandloyal.vn/tournaments?tourId=5072' }]],
    '2026-11-29': [['12:00', '#39', 'Main Event – Final Table (livestream)', 18.7, '16B', '']]
  },
  cp: {
    '2026-11-28': [['10:00', '', 'CenterP Morning Deepstack – GTD 100 entries', 0.976, '80M', '15:30', { stack: '50K', pl: '70/126', lv: 'Level 9 · 800/1.6k/1.6k' }], ['10:30', '', 'Satellite for Navi Nighthawk – GTD 4 tickets', 0.42, '1K', '12:04', { stack: '8K' }], ['11:00', '', 'Center-P Navi Nighthawk – GTD 100 entries (Live stream)', 2.88, '1K', '17:33', { stack: '50K', pl: '54/71', lv: 'Level 7 · 500/1k/1k' }], ['14:00', '', 'CenterP Satellite for Mini Highroller – GTD 4 tickets', 0.65, '1K', '15:30', { stack: '8K', pl: '17/22', lv: 'Level 3 · 200/300' }], ['15:00', '', 'CenterP Daily – GTD 100 entries', 0.732, '70M', '19:30', { stack: '25K', pl: '1/1', lv: 'Level 1 · 100/200' }], ['17:00', '', 'CPM Mini Highroller – GTD 30 entries (15% ITM)', 3.33, '1K', '21:05', { stack: '100K', lv: 'Level 1 · 300/500/500' }]]
  }
,
  gp: { '2026-11-28': [['10:00', '', 'Satellite to Saturday Grand (1 in 8)', 0.42, '14.43M', '', { done: true }], ['10:00', '', 'Grand Morning Grind', 0.854, '70M', 'L12 · 15:30', { pl: '42/83', lv: 'Level 11' }], ['11:00', '', 'Saturday Grand (2 pts/ITM)', 2.89, '250M', 'L12 · 17:30', { pl: '44/66', lv: 'Level 8' }], ['14:00', '', 'Satellite to Mini Grand Challenge (1 in 6)', 0.46, '4 vé', 'L7 · 15:55', { pl: '9/15', lv: 'Level 4' }], ['15:00', '', 'Daily Deepstack', 0.732, '60M', 'L12 · 19:30', { pl: '8/8', lv: 'Đang nghỉ (break)' }], ['17:00', '', 'Mini Grand Challenge', 2.33, '60M', 'L9 · 21:15'], ['19:00', '', 'Mini High Roller I', 8.88, '120M', 'L8 · 22:40'], ['20:00', '', 'Deepstack Night Turbo', 1.22, '30M', 'L9 · 23:20'], ['22:00', '', 'Mini High Roller II', 6.66, '60M', 'L7 · 23:55']],
    '2026-11-29': [['10:00', '', 'Grand Morning Grind', 0.854, '70M', 'L12 · 15:30'], ['10:00', '', 'Satellite to Sunday Classic (1 in 8)', 0.36, '5 vé', 'L7 · 11:55'], ['11:00', '', 'Sunday Classic (2 pts/ITM)', 2.33, '200M', 'L12 · 18:06'], ['14:00', '', 'Satellite to Mini Grand Challenge (1 in 6)', 0.46, '4 vé', 'L7 · 15:55'], ['15:00', '', 'Daily Deepstack', 0.732, '60M', 'L12 · 19:30'], ['17:00', '', 'Mini Grand Challenge', 2.33, '60M', 'L9 · 21:15'], ['19:00', '', 'Mini High Roller I', 8.88, '120M', 'L8 · 22:40'], ['20:00', '', 'Deepstack Night Turbo', 1.22, '30M', 'L9 · 23:20'], ['22:00', '', 'Mini High Roller II', 6.66, '60M', 'L7 · 23:55']] },
  ar: { '2026-11-28': [['10:00', '', '[Main] Saturn Chronicles', 0.976, '80M', '16:00', { stack: '50K', pl: '47/94', lv: 'Level 10' }], ['14:00', '', 'Colosseum Arena Express', 0.61, '50M', '18:10', { stack: '30K', pl: '41/49', lv: 'Level 3' }], ['15:00', '', 'Satellite for The Gladiator Dash 1in6', 0.244, '5 vé', '16:44', { stack: '10K' }], ['17:00', '', 'The Gladiator Dash (15% ITM)', 1.22, '30M', '20:48', { stack: '40K' }], ['18:00', '', 'Hyper Clash', 0.488, '40M', '21:30', { stack: '25K' }], ['20:30', '', 'Arena Night (15% ITM)', 0.976, '12M', '22:20', { stack: '40K' }]] }
};
const HN_SNAP = { cp: { date: '2026-11-28', at: '14:29' }, gp: { date: '2026-11-28', at: '14:56' }, ar: { date: '2026-11-28', at: '15:00' } };
const HN_WEEKLY = {
  qd: { title: 'Quads Weekly – giải hằng ngày', src: 'https://quadspoker.vn/series/quads-weekly-2311-29112026', week: '23/11 – 29/11/2026',
    rows: [['10:00', 'Daily Megastack', 'Hằng ngày', 1.22, '100M'], ['11:00', 'Quads Kickstarter', 'Thứ 6, Chủ nhật', 2.53, '220M'], ['11:00', 'Quads Genesis', 'Thứ 7', 2.885, '250M'], ['12:00', 'Daily Express I', 'Hằng ngày', 1.525, '12.5M'], ['13:45', 'Daily Express II', 'Hằng ngày', 1.83, '15M'], ['15:00', 'Deepstack Turbo', 'Hằng ngày', 0.732, '60M'], ['15:30', 'Daily Express III', 'Hằng ngày', 2.33, '20M'], ['17:30', 'Cronus Superstack 8-Max', 'Hằng ngày', 2.33, '60M'], ['21:30', 'Evening Storm 8-Max', 'Hằng ngày', 1.525, '12.5M']] }
};
const HN_FEST = [
  { id: 'glpc6', club: 'gl', name: 'GLPC VI – Ultimate Showdown', from: '2026-11-18', to: '2026-11-29', gtd: '', src: 'https://grandloyal.vn/series/121',
    ev: [['25–29/11', 'Main Event (#39)', 'Day 2 ngày 28/11 · Final Table 29/11 (livestream)', 18.7, '16B'], ['28/11', 'High Roller Firenado (#58)', '', 33, '3B'], ['28/11', 'Weekend Special (#57)', '', 9.9, '800M']],
    days: HN_DAYS.gl },
  { id: 'qpcw26', club: 'qd', name: 'QPC Winter 2026', from: '2026-12-12', to: '2026-12-23', gtd: '71 event', src: 'https://quadspoker.vn/series/qpc-winter-2026',
    ev: [['12–13/12', 'Ultra Stack Championship', '2 flight', 16.5, '5B'], ['13–15/12', 'Kick Off Event', '5 flight', 6.6, '8B'], ['13–14/12', 'High Roller – Grand Prix', '', 44, '4B'], ['15–16/12', 'Superstar Challenge', '', 140, '5B'], ['15–18/12', 'QPC Cup', '5 flight', 22, '15B'], ['18–22/12', 'Main Event', '5 flight', 33, '25B'], ['18–19/12', 'Super High Roller – Prestige', '', 109, '3B'], ['21–22/12', 'High Roller – Legacy', '', 66, '6B'], ['21–23/12', 'Mini Main Event', '5 flight', 11, '10B']],
    days: {"2026-12-12":[["10:00","#1","Ultra Stack Championship Day 1/A",16.5,"5B"],["10:00","","Satellite To Ultra Stack Championship",1.9,"5 vé"],["11:30","#2","QPC - Genesis",4.5,"400M"],["12:30","","Satellite To Ultra Stack Championship",1.9,"5 vé"],["15:00","#3","Megastack Turbo",3.4,"150M"],["16:30","#1","Ultra Stack Championship Day 1/B",16.5,"5B"],["18:30","#4","Mini High Roller",11.0,"300M"],["19:30","#5","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To Kick Off Event",0.8,"5 vé"],["21:30","#6","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-13":[["10:00","","Mega Satellite To Kick Off Event",0.8,"15 vé"],["10:30","#7","Kick Off Event Day 1/A",6.6,"8B"],["12:00","#8","High Roller - Grand Prix Day 1",44.0,"4B"],["12:00","#1","Ultra Stack Championship Final (Live)",16.5,"5B"],["12:30","","Mega Satellite To Kick Off Event",0.8,"10 vé"],["15:00","#9","Megastack Turbo",3.4,"150M"],["16:30","#7","Kick Off Event Day 1/B",6.6,"8B"],["18:30","#10","Mini High Roller",11.0,"300M"],["19:30","#11","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To Kick Off Event",0.8,"5 vé"],["21:30","#12","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-14":[["10:00","","Mega Satellite To Kick Off Event",0.8,"15 vé"],["10:00","#7","Kick Off Event Day 1/C",6.6,"8B"],["11:30","#13","QPC - Heater",5.5,"500M"],["12:00","#14","High Roller - Single Day",88.0,"2.5B"],["12:00","#8","High Roller - Grand Prix Final (Live)",44.0,"4B"],["12:30","","Mega Satellite To Kick Off Event",0.8,"10 vé"],["15:00","#15","Megastack Turbo",3.4,"150M"],["15:30","#7","Kick Off Event Day 1/D",6.6,"8B"],["18:30","#16","Mini High Roller",16.5,"450M"],["19:30","#17","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To QPC Cup",2.5,"5 vé"],["20:30","#7","Kick Off Event Day 1/E",6.6,"8B"],["21:30","#18","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-15":[["10:00","","Satellite To QPC Cup",2.5,"8 vé"],["11:00","#19","QPC Cup Day 1/A",22.0,"15B"],["11:30","#7","Kick Off Event Final (Live)",6.6,"8B"],["11:30","#20","QPC - Supreme",8.8,"800M"],["12:30","","Satellite To QPC Cup",2.5,"5 vé"],["13:00","#21","Superstar Challenge Day 1",140.0,"5B"],["15:00","#22","Megastack Turbo",3.4,"150M"],["18:30","#23","Mini High Roller",16.5,"450M"],["19:30","#24","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To QPC Cup",2.5,"3 vé"],["21:30","#25","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-16":[["10:00","","Satellite To QPC Cup",2.5,"8 vé"],["10:30","#19","QPC Cup Day 1/B",22.0,"15B"],["11:00","#21","Superstar Challenge Day 2 (Live)",140.0,"5B"],["11:30","#26","QPC - Premium",6.6,"600M"],["12:30","#27","High Roller - Golden Wings Day 1",55.0,"2.5B"],["12:30","","Satellite To QPC Cup",2.5,"5 vé"],["15:00","#28","Megastack Turbo",3.4,"150M"],["17:00","#19","QPC Cup Day 1/C",22.0,"15B"],["18:30","#29","Mini High Roller",11.0,"300M"],["19:30","#30","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To QPC Cup",2.5,"3 vé"],["21:30","#31","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-17":[["10:00","","Satellite To QPC Cup",2.5,"8 vé"],["10:30","#19","QPC Cup Day 1/D",22.0,"15B"],["11:30","#32","QPC - Superstack",11.0,"1B"],["12:00","#27","High Roller - Golden Wings Final (Live)",55.0,"2.5B"],["12:30","","Satellite To QPC Cup",2.5,"5 vé"],["15:00","#33","Megastack Turbo",3.4,"150M"],["17:00","#19","QPC Cup Day 1/E",22.0,"15B"],["18:30","#34","Mini High Roller",11.0,"300M"],["19:30","#35","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To Main Event",3.6,"3 vé"],["21:30","#36","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-18":[["10:00","","Satellite To Main Event",3.6,"5 vé"],["11:00","#37","Main Event Day 1/A",33.0,"25B"],["11:30","#38","QPC - Classic",7.7,"700M"],["12:00","#39","Super High Roller - Prestige Day 1",109.0,"3B"],["12:00","#19","QPC Cup Final (Live)",22.0,"15B"],["12:30","","Satellite To Main Event",3.6,"3 vé"],["15:00","#40","Megastack Turbo",3.4,"150M"],["18:30","#41","Mini High Roller",11.0,"300M"],["19:30","#42","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To Main Event",3.6,"3 vé"],["21:30","#43","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-19":[["10:00","","Satellite To Main Event",3.6,"5 vé"],["10:30","#37","Main Event Day 1/B",33.0,"25B"],["11:00","#39","Super High Roller - Prestige Day 2 (Live)",109.0,"3B"],["11:30","#44","QPC - Unity",6.6,"600M"],["12:30","","Satellite To Main Event",3.6,"3 vé"],["12:30","#45","High Roller - Single Day",44.0,"2B"],["15:00","#46","Megastack Turbo",3.4,"150M"],["17:00","#37","Main Event Day 1/C",33.0,"25B"],["18:30","#47","Mini High Roller",11.0,"300M"],["19:30","#48","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To Main Event",3.6,"3 vé"],["21:30","#49","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-20":[["10:00","","Satellite To Main Event",3.6,"5 vé"],["10:30","#37","Main Event Day 1/D",33.0,"25B"],["11:30","#50","QPC - Signature",11.0,"1B"],["15:00","#51","Megastack Turbo",3.4,"150M"],["17:00","#37","Main Event Day 1/E",33.0,"25B"],["18:30","#52","Mini High Roller",16.5,"450M"],["19:30","#53","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To Mini Main Event",1.3,"5 vé"],["21:30","#54","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-21":[["10:00","","Mega Satellite To Mini Main Event",1.3,"10 vé"],["11:00","#55","Mini Main Event Day 1/A",11.0,"10B"],["12:00","#37","Main Event Day 2 (Live)",33.0,"25B"],["12:30","","Satellite To Mini Main Event",1.3,"5 vé"],["13:00","#56","High Roller - Legacy Day 1",66.0,"6B"],["15:00","#57","Megastack Turbo",3.4,"150M"],["17:00","#55","Mini Main Event Day 1/B",11.0,"10B"],["18:30","#58","Mini High Roller",11.0,"300M"],["19:30","#59","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To Mini Main Event",1.3,"5 vé"],["21:38","#60","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-22":[["10:00","#55","Mini Main Event Day 1/C",11.0,"10B"],["10:00","","Mega Satellite To Mini Main Event",1.3,"10 vé"],["12:00","#37","Main Event Final (Live)",33.0,"25B"],["12:00","#61","High Roller - Single Day",33.0,"1B"],["12:30","","Satellite To Mini Main Event",1.3,"5 vé"],["12:30","#56","High Roller - Legacy Final",66.0,"6B"],["15:00","#62","Megastack Turbo",3.4,"150M"],["16:30","#55","Mini Main Event Day 1/D",11.0,"10B"],["18:30","#63","Mini High Roller",11.0,"300M"],["19:30","#64","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["20:00","","Satellite To The Rescue",0.8,"5 vé"],["21:00","#55","Mini Main Event Day 1/E",11.0,"10B"],["21:30","#65","Evening Storm 8-max (20% ITM)",2.3,"50M"]],"2026-12-23":[["10:00","","Satellite To The Rescue",0.8,"5 vé"],["11:30","#66","QPC - The Rescue",6.6,"600M"],["12:00","#55","Mini Main Event Final (Live)",11.0,"10B"],["12:30","#67","High Roller - Last Chance",33.0,"1.5B"],["15:00","#68","Megastack Turbo",3.4,"150M"],["18:30","#69","Mini High Roller",11.0,"300M"],["19:30","#70","NLH Super Hyper Turbo (20% ITM)",4.5,"100M"],["21:30","#71","Evening Storm 8-max (20% ITM)",2.3,"50M"]]} },
  { id: 'qpcc26', club: 'qd', name: 'QPC Circuit 2026', from: '2026-10-12', to: '2026-10-21', gtd: '', src: 'https://quadspoker.vn/series/qpc-circuit-2026' },
  { id: 'usopvn26', club: 'gl', name: 'USOP Vietnam 2026', from: '2026-08-27', to: '2026-09-09', gtd: '', src: 'https://grandloyal.vn/gallery/usop-vietnam-2026-27th-aug-9th-sept-2026' },
  { id: 'qpcau26', club: 'qd', name: 'QPC Autumn 2026', from: '2026-08-09', to: '2026-08-19', gtd: '', src: 'https://quadspoker.vn/series/qpc-autumn-2026' }
];
const hnGtd = g => /^[\d.]+B$/.test(g) ? g.slice(0, -1).replace('.', ',') + ' tỷ' : /^[\d.]+M$/.test(g) ? g.slice(0, -1).replace('.', ',') + ' triệu' : g;
const hnBi = m => Math.round(m * 1e6).toLocaleString('en-US') + ' ₫';
const HN = { club: 'all', show: 'up', open: 'glpc6', day: {}, sat: true };
function hnEnsure() { if (!S.hn) S.hn = { saved: {}, notes: {} }; return S.hn; }
const hnD = s => new Date(s + 'T00:00:00');
function hnStatus(f) { const t = today(); return t < f.from ? 'up' : t > f.to ? 'end' : 'live'; }
const hnFmt = s => s.split('-').reverse().join('/');
function hnDays(f) { return Math.round((hnD(f.from) - hnD(today())) / 864e5); }
PAGES['giai-ha-noi'] = {
  view() {
    const H = hnEnsure();
    let list = HN_FEST.filter(f => (HN.club === 'all' || f.club === HN.club));
    const st = f => hnStatus(f);
    if (HN.show === 'up') list = list.filter(f => st(f) !== 'end'); else if (HN.show === 'end') list = list.filter(f => st(f) === 'end'); else if (HN.show === 'saved') list = list.filter(f => H.saved[f.id]);
    list.sort((a, b) => HN.show === 'end' ? b.from.localeCompare(a.from) : a.from.localeCompare(b.from));
    const live = HN_FEST.filter(f => st(f) === 'live'), next = HN_FEST.filter(f => st(f) === 'up').sort((a, b) => a.from.localeCompare(b.from))[0];
    return `<div class="ph"><div><h1>Giải đấu Hà Nội</h1><p>Lịch thi đấu lấy từ web của Grand Loyal (grandloyal.vn), Quads (quadspoker.vn), Center Poker (centerpoker.vn), Grand Poker Hanoi (grandpokerhanoi.com), Arena Poker (arenapoker.vn) và Royal Poker Khâm Thiên (royal-poker.com).</p></div></div>
${hnLiveHTML()}
${live.length || next ? `<section class="pan hnnow" style="margin-top:16px">${live.map(f => `<div class="row between" style="gap:10px"><div><span class="tag good">Đang diễn ra</span> <b>${esc(f.name)}</b> <span class="mute small">· ${HN_CLUBS[f.club].short} · ${hnFmt(f.from)} – ${hnFmt(f.to)}</span></div><button class="btn sm" data-a="hnOpen" data-id="${f.id}">Xem lịch</button></div>`).join('')}${next ? `<div class="row between" style="gap:10px;${live.length ? 'margin-top:10px' : ''}"><div><span class="tag gold">Sắp tới</span> <b>${esc(next.name)}</b> <span class="mute small">· ${HN_CLUBS[next.club].short} · còn ${hnDays(next)} ngày (${hnFmt(next.from)})</span></div><button class="btn sm" data-a="hnOpen" data-id="${next.id}">Xem lịch</button></div>` : ''}</section>` : ''}
${Object.entries(HN_WEEKLY).filter(([k]) => HN.club === 'all' || HN.club === k).map(([k, w]) => `<section class="pan" style="margin-top:16px"><div class="row between"><h2>${w.title}</h2><span class="tag">${HN_CLUBS[k].short}</span></div><p class="mute small" style="margin:4px 0 8px">Theo lịch tuần ${w.week} trên web CLB – các giải lặp lại hằng tuần, có thể thay đổi.</p>
  <div class="tscroll"><table class="t"><thead><tr><th>Giờ</th><th>Giải</th><th>Ngày</th><th class="r">Buy-in</th><th class="r">GTD</th></tr></thead><tbody>${w.rows.map(([t, n, d, b, g]) => `<tr><td class="num">${t}</td><td><b>${esc(n)}</b></td><td class="small">${d}</td><td class="r num" style="white-space:nowrap">${hnBi(b)}</td><td class="r num" style="white-space:nowrap">${hnGtd(g)}</td></tr>`).join('')}</tbody></table></div>
  <a class="btn sm ghost" style="margin-top:8px" href="${w.src}" target="_blank" rel="noopener">Xem lịch tuần trên ${HN_CLUBS[k].web.replace('https://', '')}</a></section>`).join('')}
<div class="row between" style="margin:16px 0 10px;gap:10px"><h2>Series / festival</h2>
<div class="seg">${[['up', 'Đang & sắp diễn ra'], ['saved', 'Đã lưu'], ['end', 'Đã kết thúc']].map(([k, l]) => `<button class="${HN.show === k ? 'on' : ''}" data-a="hnShow" data-k="${k}">${l}</button>`).join('')}</div></div>
<div class="hgrows">${list.map(f => hnCard(f, H)).join('') || '<p class="mute">Không có festival phù hợp.</p>'}</div>
<p class="note" style="margin-top:16px">Dữ liệu chỉ lấy từ web chính thức của các CLB: grandloyal.vn, quadspoker.vn, centerpoker.vn, grandpokerhanoi.com và arenapoker.vn, kiểm tra lần cuối ngày ${hnFmt(HN_CHECKED)}. Lịch, buy-in và guarantee có thể thay đổi – luôn xác nhận với CLB trước khi đi. Tham gia giải đấu phải tuân thủ quy định pháp luật Việt Nam về độ tuổi và giấy tờ.</p>`;
  }
};
function hnCard(f, H) {
  const s = hnStatus(f), open = HN.open === f.id, c = HN_CLUBS[f.club];
  const badge = s === 'live' ? '<span class="tag good">Đang diễn ra</span>' : s === 'up' ? `<span class="tag gold">Còn ${hnDays(f)} ngày</span>` : '<span class="tag">Đã kết thúc</span>';
  return `<div class="hnf ${open ? 'open' : ''}"><div class="row between" style="gap:10px;align-items:flex-start">
    <button class="lnk" data-a="hnOpen" data-id="${f.id}" aria-expanded="${open}" style="text-align:left;flex:1;min-width:0"><div class="row" style="gap:6px">${badge}<span class="tag">${c.short}</span></div><b style="display:block;margin-top:6px;font-size:17px">${esc(f.name)}</b><span class="mute small">${hnFmt(f.from)} – ${hnFmt(f.to)}${f.gtd ? ' · ' + esc(f.gtd) : ''}</span></button>
    <button class="btn sm ${H.saved[f.id] ? 'pri' : 'ghost'}" data-a="hnSave" data-id="${f.id}" aria-pressed="${!!H.saved[f.id]}">${H.saved[f.id] ? '★ Đã lưu' : '☆ Lưu'}</button></div>
    ${open ? `<div style="margin-top:12px">${f.ev ? `<div class="tscroll"><table class="t"><thead><tr><th>Ngày</th><th>Event</th><th class="r">Buy-in</th><th class="r">GTD</th></tr></thead><tbody>${f.ev.map(([d, n, fl, bi, g]) => `<tr${hnToday(d, f) ? ' class="hl"' : ''}><td class="num" style="white-space:nowrap">${d}${hnToday(d, f) ? '<div class="small good">Hôm nay</div>' : ''}</td><td><b>${esc(n)}</b>${fl ? `<div class="mute small">${fl}</div>` : ''}</td><td class="r num" style="white-space:nowrap">${hnBi(bi)}</td><td class="r num" style="white-space:nowrap">${hnGtd(g)}</td></tr>`).join('')}</tbody></table></div><p class="mute small" style="margin:6px 0 0">Event chính của series.${f.days ? ' Lịch từng ngày ở bên dưới.' : ' Lịch đầy đủ xem ở nguồn bên dưới.'}</p>${f.days ? hnDaysHTML(f) : ''}` : '<p class="mute small" style="margin:0">Chi tiết event xem trên web của CLB (nút Nguồn lịch).</p>'}
      <div class="row" style="gap:6px;margin-top:10px">${s !== 'end' ? `<a class="btn sm" href="${hnGcal(f)}" target="_blank" rel="noopener">Thêm vào Google Calendar</a>` : ''}<a class="btn sm ghost" href="${f.src}" target="_blank" rel="noopener">Nguồn lịch</a><a class="btn sm ghost" href="${c.web}" target="_blank" rel="noopener">Website CLB</a></div>
      <label class="f" for="hn_n_${f.id}" style="margin-top:12px">Ghi chú của bạn</label><textarea id="hn_n_${f.id}" rows="2" data-in="hnNote" data-id="${f.id}" placeholder="VD: đặt phòng gần CLB, chơi Kick Off flight ngày 13/12…">${esc(H.notes[f.id] || '')}</textarea></div>` : ''}
  </div>`;
}
function hnToday(d, f) { const m = d.match(/^(\d+)(?:–(\d+))?\/(\d+)$/); if (!m) return false; const t = new Date(), y = +f.from.slice(0, 4), mo = +m[3]; if (t.getFullYear() !== y || t.getMonth() + 1 !== mo) return false; const a = +m[1], b = +(m[2] || m[1]); return t.getDate() >= a && t.getDate() <= b; }
function hnDaysHTML(f) {
  const ds = Object.keys(f.days).sort(), t = today(), d = HN.day[f.id] || (ds.includes(t) ? t : ds.find(x => x > t) || ds[0]);
  const rows = (f.days[d] || []).filter(r => HN.sat || r[1]);
  const wd = x => ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][hnD(x).getDay()];
  return `<h3 style="margin-top:16px">Lịch từng ngày</h3><div class="hndays" role="tablist">${ds.map(x => `<button class="${x === d ? 'on' : ''}" data-a="hnDay" data-id="${f.id}" data-d="${x}" role="tab" aria-selected="${x === d}"><span class="small">${wd(x)}</span><b>${x.slice(8)}/${x.slice(5, 7)}</b>${x === t ? '<i>hôm nay</i>' : ''}</button>`).join('')}</div>
  <label class="small row" style="gap:6px;margin:8px 0"><input type="checkbox" data-in="hnSat" ${HN.sat ? 'checked' : ''}> Hiện satellite</label>
  <div class="tscroll"><table class="t"><thead><tr><th>Giờ</th><th>Event</th><th class="r">Buy-in</th><th class="r">GTD</th></tr></thead><tbody>${rows.map(([tm, no, n, b, g]) => `<tr${/Main Event|Final(?!e)/.test(n) && no ? ' class="hl"' : ''}><td class="num">${tm || '—'}</td><td>${no ? `<span class="mute small">${no}</span> ` : '<span class="tag" style="font-size:11px">Satellite</span> '}<b>${esc(n)}</b></td><td class="r num" style="white-space:nowrap">${hnBi(b)}</td><td class="r num" style="white-space:nowrap">${hnGtd(g)}</td></tr>`).join('')}</tbody></table></div>`;
}
A.hnDay = el => { HN.day[el.dataset.id] = el.dataset.d; rerender(); };
IN.hnSat = el => { HN.sat = el.checked; rerender(); };
/* ---- feed tự động: tác vụ định kỳ ghi lịch mới vào db doc 'feed/hn-days' ---- */
const HN_FEED = { st: 'init', updated: null, err: '' };
function hnApplyFeed(d) {
  if (!d || !d.days) return;
  for (const club of Object.keys(HN_CLUBS)) {
    const days = d.days[club]; if (!days) continue;
    for (const [date, rows] of Object.entries(days)) {
      if (!Array.isArray(rows)) continue;
      HN_DAYS[club][date] = rows.map(o => [String(o.t || ''), String(o.no || ''), String(o.n || ''), +o.b || 0, String(o.g || ''), String(o.lr || ''), (o.stack || o.pl || o.lv || o.mins || o.url || o.done || o.avg || o.pp || o.nb) ? { done: !!o.done, avg: o.avg ? String(o.avg) : '', pp: o.pp ? String(o.pp) : '', nb: o.nb ? String(o.nb) : '', stack: o.stack ? String(o.stack) : '', pl: o.pl ? String(o.pl) : '', lv: o.lv ? String(o.lv) : '', mins: +o.mins || 0, url: /^https:\/\/(grandloyal\.vn|quadspoker\.vn|centerpoker\.vn|arenapoker\.vn|grandpokerhanoi\.com|royal-poker\.com)\//.test(o.url || '') ? String(o.url) : '' } : null]);
      HN_FEST.filter(f => f.club === club && f.days && f.days !== HN_DAYS[club] && f.days[date]).forEach(f => { f.days[date] = HN_DAYS[club][date]; });
    }
  }
  if (d.snap) for (const [k, v] of Object.entries(d.snap)) if (v && v.date) HN_SNAP[k] = { date: String(v.date), at: String(v.at || '') };
  HN_FEED.updated = d.updated ? String(d.updated) : null;
}
(async () => {
  try {
    for (let i = 0; i < 30 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 100));
    const db = window.claude && window.claude.use ? await window.claude.use('db') : null;
    if (!db) { HN_FEED.st = 'off'; return; }
    const ref = db.doc('feed/hn-days');
    const pull = async () => { try { const sn = await ref.get(); if (sn.exists) { hnApplyFeed(sn.data()); HN_FEED.st = 'ok'; } else HN_FEED.st = 'empty'; } catch (e) { HN_FEED.st = 'err'; } if (route === 'giai-ha-noi' && !document.activeElement.matches('textarea,input[type=text]')) rerender(); };
    await pull();
    try { ref.onSnapshot(sn => { if (sn.exists) { hnApplyFeed(sn.data()); HN_FEED.st = 'ok'; if (route === 'giai-ha-noi' && !document.activeElement.matches('textarea,input[type=text]')) rerender(); } }); } catch (e) { }
    setInterval(pull, 5 * 60000);
  } catch (e) { HN_FEED.st = 'off'; }
})();
function hnFeedLine() {
  if (HN_FEED.st === 'ok' && HN_FEED.updated) { const u = new Date(HN_FEED.updated); return `Lịch tự cập nhật từ web CLB · lần gần nhất ${isNaN(u) ? esc(HN_FEED.updated) : u.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + u.toLocaleDateString('vi-VN')} · app kiểm tra dữ liệu mới mỗi 5 phút`; }
  if (HN_FEED.st === 'off') return window.IOS_BUILD ? 'Lịch cập nhật đến ngày phát hành phiên bản app này' : 'Chế độ xem này không đọc được dữ liệu tự cập nhật – đang hiển thị lịch có sẵn trong app';
  return 'Đang hiển thị lịch có sẵn trong app';
}
/* ---- bảng giải đang diễn ra ---- */
const hnMin = t => { const m = /(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
function hnRowsOn(date) {
  const out = [], seen = new Set();
  const add = (club, rows) => (rows || []).forEach(r => { if (seen.has(r)) return; seen.add(r); out.push({ club, r }); });
  Object.keys(HN_CLUBS).forEach(k => { add(k, HN_DAYS[k][date]); HN_FEST.filter(f => f.club === k && f.days).forEach(f => add(k, f.days[date])); });
  return out.sort((a, b) => (hnMin(a.r[0]) ?? -1) - (hnMin(b.r[0]) ?? -1));
}
function hnState(r, isToday) {
  if (r[6] && r[6].done) return ['done', 'Đã kết thúc'];
  const st = hnMin(r[0]), lr = hnMin(r[5]), now = new Date(), nm = now.getHours() * 60 + now.getMinutes();
  if (!isToday) return ['up', 'Sắp diễn ra'];
  let lrEnd = lr; if (lr != null && st != null && lr < st) lrEnd = lr + 1440;
  if (st == null) return ['run', 'Trong ngày'];
  if (nm < st) return ['up', 'Sắp diễn ra'];
  if (lrEnd != null && nm >= lrEnd) return ['done', 'Đã đóng đăng ký'];
  return ['run', 'Đang chạy'];
}
const hnK = m => m >= 1 ? (Math.round(m * 1000) / 1000).toString().replace(/\.?0+$/, '') + 'M' : Math.round(m * 1000) + 'K';
const hnG = g => /^[\d.]+[KMB]$/.test(g) ? g : g;
function hnLiveHTML() {
  const t = today(); let d = t, rows = hnRowsOn(t);
  if (!rows.length) { const all = new Set(); Object.values(HN_DAYS).forEach(o => Object.keys(o).forEach(x => all.add(x))); HN_FEST.forEach(f => f.days && Object.keys(f.days).forEach(x => all.add(x))); d = [...all].sort().find(x => x > t); rows = d ? hnRowsOn(d) : []; }
  if (HN.club !== 'all') rows = rows.filter(x => x.club === HN.club);
  const isToday = d === t, dl = d ? `${isToday ? 'Hôm nay' : ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][hnD(d).getDay()]}, ${hnFmt(d)}` : '';
  const shown = HN.liveAll ? rows : rows.filter(x => hnState(x.r, isToday)[0] !== 'done');
  const snaps = Object.entries(HN_SNAP).filter(([k, v]) => v.date === d && rows.some(x => x.club === k));
  return `<section style="margin-top:4px"><div class="row between" style="gap:10px;margin-bottom:10px"><div><h2>Giải đấu ${isToday ? 'hôm nay' : 'sắp tới'}</h2><p class="mute small" style="margin:2px 0 0">${d ? dl : 'Chưa có lịch trên web CLB'} · trạng thái tính theo giờ trên thiết bị của bạn</p><p class="small" style="margin:2px 0 0"><span class="dotlive ${HN_FEED.st === 'ok' ? 'on' : ''}"></span>${hnFeedLine()}</p></div>
  <div class="row" style="gap:10px"><div class="seg">${[['all', 'Tất cả'], ...Object.keys(HN_CLUBS).map(k => [k, HN_CLUBS[k].short])].map(([k, l]) => `<button class="${HN.club === k ? 'on' : ''}" data-a="hnClub" data-k="${k}">${l}</button>`).join('')}</div><label class="small row" style="gap:6px"><input type="checkbox" data-in="hnLiveAll" ${HN.liveAll ? 'checked' : ''}> Hiện giải đã đóng đăng ký</label></div></div>
  ${shown.length ? `<div class="tcards">${shown.map(({ club, r }) => hnTCard(club, r, isToday, d)).join('')}</div>` : `<p class="mute">${rows.length ? 'Tất cả giải trong ngày đã đóng đăng ký.' : 'Không có giải nào trong lịch đã công bố.'}</p>`}
  <p class="mute small" style="margin:10px 0 0">Nguồn: ${[...new Set(rows.map(x => HN_CLUBS[x.club].web.replace('https://', '').split('/')[0]))].join(', ') || 'web các CLB'}.${snaps.map(([k, v]) => ` Số người chơi và level của ${HN_CLUBS[k].short} là ảnh chụp lúc ${v.at} ngày ${hnFmt(v.date)} – không tự cập nhật.`).join('')} Ô nào web CLB không công bố sẽ hiện “—”.${HN.club === 'ar' || HN.club === 'all' ? '' : ''}</p></section>`;
}
function hnTCard(club, r, isToday, d) {
  const [k, label] = hnState(r, isToday), x = r[6] || {}, c = HN_CLUBS[club];
  const rc = r[5] ? r[5].split('·').pop().trim() : '—';
  return `<article class="tcard ${k}"><div class="row between" style="gap:8px"><div class="row" style="gap:10px;align-items:baseline"><span class="tc-time">${r[0] || '—'}</span><span class="mute small">${isToday ? 'Hôm nay' : ''}${isToday ? ', ' : ''}${hnFmt(d)}</span></div><span class="tc-st ${k}"><i></i>${label}</span></div>
    <div class="row" style="gap:6px;margin-top:8px"><span class="tag tg-${club}">${c.short}</span>${r[1] ? `<span class="tag">${esc(r[1])}</span>` : ''}</div>
    <h3 class="tc-name">${esc(r[2])}</h3>
    ${x.pl || x.lv ? `<div class="row between" style="margin-top:4px">${x.pl ? (x.pl.includes('/') ? `<span><b>${esc(x.pl.split('/')[0])}</b><span class="mute">/${esc(x.pl.split('/')[1])} người chơi</span></span>` : `<span><b>${esc(x.pl)}</b> <span class="mute">người chơi</span></span>`) : '<span></span>'}${x.lv ? `<span class="gold small" style="font-weight:600">${esc(x.lv)}</span>` : ''}</div>` : ''}
    <div class="tc-stats"><div><span>Buy-in</span><b>${hnK(r[3])}</b></div><div><span>GTD</span><b class="gold">${esc(hnG(r[4]))}</b></div><div><span>Stack chip</span><b>${x.stack || '—'}</b></div><div><span>Đóng ĐK</span><b>${rc}</b></div></div>
    ${x.mins || x.url || x.avg || x.pp || x.nb || /^L\d+/.test(r[5] || '') ? `<div class="tc-foot">${x.avg ? `<span>Stack TB: <b>${esc(x.avg)}</b></span>` : ''}${x.pp ? `<span>Prize pool: <b>${esc(x.pp)}</b></span>` : ''}${x.nb ? `<span>Blind kế: ${esc(x.nb)}</span>` : ''}${x.mins ? `<span>⏱\uFE0E ${x.mins} phút/level</span>` : ''}${/^L\d+/.test(r[5] || '') ? `<span>Đóng đăng ký: Level ${r[5].match(/^L(\d+)/)[1]} lúc ${rc}</span>` : ''}${x.url ? `<a href="${x.url}" target="_blank" rel="noopener">Chi tiết giải ↗</a>` : ''}</div>` : ''}</article>`;
}
IN.hnLiveAll = el => { HN.liveAll = el.checked; rerender(); };
setInterval(() => { if (route === 'giai-ha-noi' && document.visibilityState === 'visible' && !document.activeElement.matches('textarea,input[type=text]')) rerender(); }, 60000);
const fmtVND = x => Math.round(x).toLocaleString('en-US') + ' ₫';
A.hnClub = el => { HN.club = el.dataset.k; rerender(); };
A.hnShow = el => { HN.show = el.dataset.k; rerender(); };
A.hnOpen = el => { const id = el.dataset.id; HN.open = HN.open === id && el.closest('.hnf') ? null : id; const f = HN_FEST.find(x => x.id === id); if (f && hnStatus(f) === 'end' && HN.show === 'up') HN.show = 'end'; if (HN.club !== 'all' && f && f.club !== HN.club) HN.club = 'all'; rerender(); setTimeout(() => { const n = document.getElementById('hn_n_' + id); if (n && !el.closest('.hnf')) n.closest('.hnf').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); };
A.hnSave = el => { const H = hnEnsure(), id = el.dataset.id; if (H.saved[id]) delete H.saved[id]; else H.saved[id] = Date.now(); save(); rerender(); };
IN.hnNote = el => { const H = hnEnsure(); const v = el.value.slice(0, 1000); if (v) H.notes[el.dataset.id] = v; else delete H.notes[el.dataset.id]; save(); };
function hnGcal(f) {
  const c = HN_CLUBS[f.club], end = dkey(new Date(hnD(f.to).getTime() + 864e5)).replace(/-/g, '');
  const q = new URLSearchParams({ action: 'TEMPLATE', text: f.name + ' – ' + c.name, dates: f.from.replace(/-/g, '') + '/' + end, location: c.addr, details: (f.gtd ? f.gtd + '\n' : '') + 'Nguồn: ' + f.src });
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}
