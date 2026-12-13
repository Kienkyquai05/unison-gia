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
if ($nm === '' || mb_strlen($ct) < 4) { http_response_code(400); echo '{"ok":false}'; exit; }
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
$digits = preg_replace('/\D+/', '', $ct);
$quick = '';
if (filter_var($ct, FILTER_VALIDATE_EMAIL)) $quick = "\n✉️ Gửi email: mailto:" . $ct;
elseif (strlen($digits) >= 8 && strlen($digits) <= 15 && preg_match('/^[\d\s\+\-\(\)\.]+$/', $ct)) {
  $w = (substr($digits, 0, 1) === '0') ? '84' . substr($digits, 1) : $digits;
  $quick = "\n💬 Mở WhatsApp: https://wa.me/" . $w;
}
$txt = "🛎 YÊU CẦU ĐẶT PHÒNG MỚI (web)\n"
  . "👤 Khách: $nm\n"
  . "📞 Liên hệ: $ct$quick\n"
  . "🌐 Ngôn ngữ web: $lang\n"
  . "🏠 " . $cut($in['h'] ?? '', 80) . " – " . $cut($in['r'] ?? '', 60) . "\n"
  . "📅 " . $d($in['din'] ?? '') . " → " . $d($in['dout'] ?? '') . " (" . (int)($in['n'] ?? 0) . " đêm) · " . (int)($in['g'] ?? 0) . " khách\n"
  . "💰 Giá web: " . $f($in['tot'] ?? 0) . " đ (" . $f($in['per'] ?? 0) . " đ/đêm)\n"
  . ($nt !== '' ? "📝 Ghi chú: $nt\n" : '')
  . "🕒 " . date('H:i d/m/Y') . "\n"
  . "➡️ Trả lời khách càng nhanh càng tốt.";
// lưu sổ dự phòng (ngoài public_html)
@file_put_contents($PRIV . '/yeu-cau.log', date('c') . "\t" . str_replace("\n", ' | ', $txt) . "\n", FILE_APPEND | LOCK_EX);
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
