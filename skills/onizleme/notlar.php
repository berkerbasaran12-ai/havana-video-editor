<?php
// Önizleme notları: GET ?v=<id> → liste · POST ?v=<id> {op:add|del|edit|done, ...} → güncel liste
// Veri: notlar/<id>.json. Bu adresi bilen herkes notları okuyup yazabilir.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$vid = $_GET['v'] ?? '';
if (!preg_match('/^[a-z0-9-]{1,60}$/D', $vid)) { http_response_code(400); echo '{"hata":"video"}'; exit; }
$liste = json_decode(@file_get_contents(__DIR__ . '/liste.json') ?: '{}', true);
if (!in_array($vid, array_column($liste['videolar'] ?? [], 'id'), true)) { http_response_code(400); echo '{"hata":"video"}'; exit; }
$dir = __DIR__ . '/notlar';
if (!is_dir($dir)) { @mkdir($dir, 0755, true); }
$file = "$dir/$vid.json";
$fp = fopen($file, 'c+');
if (!$fp) { http_response_code(500); echo '{"hata":"dosya"}'; exit; }
flock($fp, LOCK_EX);
$raw = stream_get_contents($fp);
$list = json_decode($raw ?: '[]', true);
if (!is_array($list)) $list = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $in = json_decode(file_get_contents('php://input'), true);
  $op = $in['op'] ?? '';
  $clean = function ($x) { $x = (string)$x; $x = mb_substr(trim($x), 0, 4000); return $x; };
  if ($op === 'add' && isset($in['x']) && count($list) < 1000) {
    $t = isset($in['t']) && is_numeric($in['t']) ? round((float)$in['t'], 2) : null;
    $x = $clean($in['x']);
    if ($x !== '') $list[] = ['id' => bin2hex(random_bytes(6)), 't' => $t, 'x' => $x, 'z' => date('c')];
  } elseif ($op === 'del' && isset($in['id'])) {
    $list = array_values(array_filter($list, fn($n) => $n['id'] !== $in['id']));
  } elseif ($op === 'edit' && isset($in['id'], $in['x'])) {
    foreach ($list as &$n) if ($n['id'] === $in['id']) { $n['x'] = $clean($in['x']); $n['z'] = date('c'); }
    unset($n);
  } elseif ($op === 'done' && isset($in['id'])) {
    foreach ($list as &$n) if ($n['id'] === $in['id']) $n['ok'] = !empty($in['ok']);
    unset($n);
  }
  ftruncate($fp, 0); rewind($fp);
  fwrite($fp, json_encode($list, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
  fflush($fp);
}
flock($fp, LOCK_UN); fclose($fp);
echo json_encode($list, JSON_UNESCAPED_UNICODE);
