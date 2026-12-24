<?php
// Nhận "Yêu cầu đặt phòng" từ web → gửi Telegram cho anh Kiên + lưu sổ dự phòng.
// Cấu hình (mã bot, chat id) nằm NGOÀI public_html: /home/ocaxvceahosting/unison-private/tg.php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"ok":false}'; exit; }
$PRIV = dirname(__DIR__) . '/unison-private';
if (!is_dir($PRIV)) @mkdir($PRIV, 0700, true);
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) { http_response_code(400); echo '{"ok":false}'; exit; }
if (!empty($in['web'])) { echo '{"ok":true}'; exit; } // bẫy máy spam
$cut = function ($v, $n) { $v = trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string)$v)); return mb_substr($v, 0, $n); };
$nm = $cut($in['nm'] ?? '', 80); $ct = $cut($in['ct'] ?? '', 120); $nt = $cut($in['nt'] ?? '', 300);
$bad = function ($e) { echo json_encode(['ok' => false, 'e' => $e]); exit; };
// --- kiểm tra tên ---
$nm = preg_replace('/\s+/u', ' ', $nm);
if (mb_strlen($nm) < 2 || preg_match('/^\d+$/', $nm) || !preg_match('/\p{L}.*\p{L}|\p{Han}/u', $nm)) $bad('nm');
// --- kiểm tra liên hệ theo kênh khách chọn ---
$kd = $in['kd'] ?? '';
$KN = ['wa' => 'WhatsApp', 'za' => 'Zalo', 'wc' => 'WeChat', 'em' => 'Email'];
if (!isset($KN[$kd])) $bad('ct');
if ($kd === 'em') {
  if (!filter_var($ct, FILTER_VALIDATE_EMAIL) || !preg_match('/\.[a-z]{2,}$/i', $ct)) $bad('em');
} elseif ($kd === 'wc') {
  if (!preg_match('/^[a-zA-Z][-_a-zA-Z0-9]{5,19}$/', $ct) && !preg_match('/^\+\d{7,15}$/', $ct)) $bad('wc');
} else {
  if (!preg_match('/^\+\d{7,15}$/', $ct) || preg_match('/^\+?(\d)\1+$/', $ct)) $bad('ph');
}
// gửi quá nhanh sau khi mở bảng (dưới 2,5 giây) = máy tự động → bỏ qua, không báo lỗi
if (isset($in['t']) && (int)$in['t'] < 2500) { echo '{"ok":true}'; exit; }
// --- dấu hiệu đáng ngờ (vẫn nhận, chỉ đánh dấu) ---
$warn = [];
$dg = preg_replace('/\D+/', '', $ct);
if ($dg !== '' && (preg_match('/(\d)\1{5,}/', $dg) || strpos('0123456789012345', substr($dg, -7)) !== false || strpos('9876543210987654', substr($dg, -7)) !== false)) $warn[] = 'số có dãy lặp/liên tiếp';
if ($kd === 'em' && preg_match('/@(mailinator|guerrillamail|10minutemail|tempmail|temp-mail|yopmail|trashmail|sharklasers|getnada|dispostable|maildrop|fakeinbox|throwawaymail|example)\./i', $ct)) $warn[] = 'email tạm thời/giả';
if (preg_match('/^(test|asdf|qwe|abc|aaa|xxx|zzz|na|no|none|hello|hi)\b/i', $nm) || preg_match('/^(.)\1+$/u', $nm)) $warn[] = 'tên giống điền thử';
// giới hạn 6 yêu cầu / giờ / địa chỉ mạng
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$rl = $PRIV . '/rl.json'; $now = time();
$R = @json_decode(@file_get_contents($rl), true) ?: [];
foreach ($R as $k => $ts) { $R[$k] = array_values(array_filter($ts, fn($t) => $t > $now - 3600)); if (!$R[$k]) unset($R[$k]); }
$key = substr(hash('sha256', $ip . 'unison'), 0, 16);
if (count($R[$key] ?? []) >= 6) { http_response_code(429); echo '{"ok":false}'; exit; }
$R[$key][] = $now; @file_put_contents($rl, json_encode($R), LOCK_EX);
$L = ['zh' => '中文 (khách Trung Quốc)', 'en' => 'English', 'vi' => 'Tiếng Việt'];
$lang = $L[$in['lang'] ?? ''] ?? ($in['lang'] ?? '?');
$f = fn($x) => number_format((float)$x, 0, ',', '.');
$d = function ($s) { $t = strtotime($s); return $t ? date('d/m/Y', $t) : $s; };
date_default_timezone_set('Asia/Ho_Chi_Minh');
$quick = '';
if ($kd === 'em') $quick = "\n✉️ Gửi email: mailto:" . $ct;
elseif ($kd === 'wa') $quick = "\n💬 Mở WhatsApp: https://wa.me/" . $dg;
elseif ($kd === 'za') $quick = (substr($dg, 0, 2) === '84') ? "\n💬 Mở Zalo: https://zalo.me/0" . substr($dg, 2) : "\n💬 Zalo: tìm số +$dg trong Zalo";
elseif ($kd === 'wc') $quick = "\n💬 WeChat: tìm \"$ct\" trong ô tìm kiếm WeChat → Thêm bạn";
$txt = "🛎 YÊU CẦU ĐẶT PHÒNG MỚI (web)\n"
  . "👤 Khách: $nm\n"
  . ($warn ? "⚠️ CÓ THỂ KHÔNG THẬT: " . implode(', ', $warn) . "\n" : '')
  . "📞 Liên hệ qua " . $KN[$kd] . ": $ct$quick\n"
  . "🌐 Ngôn ngữ web: $lang\n"
  . "🏠 " . $cut($in['h'] ?? '', 80) . " – " . $cut($in['r'] ?? '', 60) . "\n"
  . "📅 " . $d($in['din'] ?? '') . " → " . $d($in['dout'] ?? '') . " (" . (int)($in['n'] ?? 0) . " đêm) · " . (int)($in['g'] ?? 0) . " khách\n"
  . "💰 Giá web: " . $f($in['tot'] ?? 0) . " đ (" . $f($in['per'] ?? 0) . " đ/đêm" . ((int)($in['fee'] ?? 0) > 0 ? " + phí dọn " . $f($in['fee']) . " đ" : "") . ")\n"
  . ($nt !== '' ? "📝 Ghi chú: $nt\n" : '')
  . "🕒 " . date('H:i d/m/Y') . "\n"
  . (!empty($in['mt']) ? "📊 Thống kê Matomo: có ghi nhận lượt xem của khách\n" : "📊 Thống kê Matomo: trình duyệt khách chặn thống kê (không xem được hành vi)\n")
  . "➡️ Trả lời khách càng nhanh càng tốt.";
// lưu sổ dự phòng (ngoài public_html)
$ua = $cut($_SERVER['HTTP_USER_AGENT'] ?? '', 200); $al = $cut($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '', 60);
@file_put_contents($PRIV . '/yeu-cau.log', date('c') . "\t" . str_replace("\n", ' | ', $txt) . "\tIP=" . $ip . "\tUA=" . $ua . "\tLANG=" . $al . "\n", FILE_APPEND | LOCK_EX);
$sent = false;
$cfg = @include $PRIV . '/tg.php';
if (is_array($cfg) && !empty($cfg['token']) && !empty($cfg['chat'])) {
  foreach ((array)$cfg['chat'] as $chat) {
    $c = curl_init('https://api.telegram.org/bot' . $cfg['token'] . '/sendMessage');
    curl_setopt_array($c, [CURLOPT_POST => 1, CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 12,
      CURLOPT_POSTFIELDS => ['chat_id' => $chat, 'text' => $txt, 'disable_web_page_preview' => 'true']]);
    $res = json_decode((string)curl_exec($c), true); curl_close($c);
    if (!empty($res['ok'])) $sent = true;
  }
}
echo json_encode(['ok' => true, 'tg' => $sent]);
