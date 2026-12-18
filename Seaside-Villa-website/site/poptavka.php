<?php
/* =========================================================================
   ODESLÁNÍ POPTÁVKY Z WEBU DO E-MAILU
   Formulář „Poptat termín“ pošle údaje sem a skript je odešle na adresu níže.
   Na hostingu se nic neukládá, kromě počítadla proti spamu (bez údajů hosta).
   Soubor je stejný pro obě vily. Funguje jen na hostingu s PHP (7.2 a novější).
   ========================================================================= */

const PRIJEMCE   = 'info@villalatejita.com';   // sem chodí poptávky
const ODESILATEL = 'info@villalatejita.com';   // musí být adresa na vlastní doméně, jinak pošta skončí ve spamu
const DOMENY     = ['villalatejita.com', 'www.villalatejita.com'];
const VILY       = [
    'horizont' => ['nazev' => 'Horizont Villa La Tejita', 'hostu' => 6],
    'seaside'  => ['nazev' => 'Seaside Villa La Tejita',  'hostu' => 4],
];
const JAZYKY     = ['cs' => 'čeština', 'en' => 'angličtina', 'es' => 'španělština', 'de' => 'němčina'];
const LIMIT_ZA_HODINU = 20;                    // nejvýš tolik poptávek z jedné IP adresy

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function konec(int $kod, string $chyba = ''): void
{
    http_response_code($kod);
    echo json_encode($chyba === '' ? ['ok' => true] : ['ok' => false, 'error' => $chyba]);
    exit;
}

/* Text z formuláře: platné UTF-8, bez řídicích znaků, omezená délka. */
function pole(string $klic, int $max, bool $viceRadku = false): string
{
    $v = $_POST[$klic] ?? '';
    if (!is_string($v) || !preg_match('//u', $v)) konec(400, 'input');
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    $v = preg_replace($viceRadku ? '/[^\P{C}\n\t]/u' : '/[\p{C}\p{Zl}\p{Zp}]+/u', $viceRadku ? '' : ' ', $v);
    $v = trim((string) $v);
    if (strlen(utf8_delka($v)) > $max) konec(400, 'input');
    return $v;
}

/* Jeden znak "x" za každé písmeno, aby se délka nepočítala v bajtech. */
function utf8_delka(string $v): string
{
    return (string) preg_replace('/./us', 'x', $v);
}

function datum(string $v): DateTimeImmutable
{
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', $v, new DateTimeZone('UTC'));
    if (!$d || $d->format('Y-m-d') !== $v) konec(400, 'dates');
    return $d;
}

/* Předmět s diakritikou podle normy pro e-maily. */
function predmet(string $text): string
{
    $casti = array_chunk(preg_split('//u', $text, -1, PREG_SPLIT_NO_EMPTY), 10);
    return implode(' ', array_map(function ($c) {
        return '=?UTF-8?B?' . base64_encode(implode('', $c)) . '?=';
    }, $casti));
}

/* Počítadlo odeslání za hodinu. Když na něj hosting nedá zapisovat, poptávku nebrzdí. */
function prekrocenLimit(string $ip): bool
{
    $soubor = sys_get_temp_dir() . '/poptavka-' . hash('sha256', __DIR__ . $ip) . '.txt';
    $f = @fopen($soubor, 'c+');
    if (!$f) return false;
    flock($f, LOCK_EX);
    $ted = time();
    $casy = array_filter(explode("\n", (string) stream_get_contents($f)), function ($t) use ($ted) {
        return (int) $t > $ted - 3600;
    });
    $moc = count($casy) >= LIMIT_ZA_HODINU;
    if (!$moc) $casy[] = (string) $ted;
    ftruncate($f, 0);
    rewind($f);
    fwrite($f, implode("\n", $casy));
    fclose($f);
    return $moc;
}

/* ------------------------------------------------------------- kontroly */
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    konec(405, 'method');
}
$puvod = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($puvod !== '') {
    $host = strtolower((string) parse_url($puvod, PHP_URL_HOST));
    $tady = strtolower((string) preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
    if ($host === '' || ($host !== $tady && !in_array($host, DOMENY, true))) konec(403, 'origin');
}
if (pole('website', 200) !== '') konec(400, 'spam');   // skryté pole, které vyplní jen robot

$vila = VILY[pole('villa', 20)] ?? null;
if (!$vila) konec(400, 'input');

$jmeno   = pole('name', 100);
$email   = pole('email', 150);
$telefon = pole('phone', 40);
$zprava  = pole('message', 2000, true);
$jazyk   = JAZYKY[pole('lang', 5)] ?? 'neznámý';
$hostu   = filter_var(pole('guests', 3), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => $vila['hostu']]]);
$prijezd = datum(pole('arrival', 10));
$odjezd  = datum(pole('departure', 10));

if ($jmeno === '') konec(400, 'name');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) konec(400, 'email');
if ($hostu === false) konec(400, 'guests');
$vcera = new DateTimeImmutable('yesterday', new DateTimeZone('UTC'));   // rezerva na časová pásma
if ($prijezd < $vcera || $odjezd <= $prijezd) konec(400, 'dates');
$noci = (int) $prijezd->diff($odjezd)->days;
if ($noci > 365) konec(400, 'dates');

if (prekrocenLimit($_SERVER['REMOTE_ADDR'] ?? '')) konec(429, 'limit');

/* --------------------------------------------------------------- e-mail */
$text = implode("\n", [
    'Nová poptávka z webu',
    '',
    'Vila:         ' . $vila['nazev'],
    'Příjezd:      ' . $prijezd->format('j. n. Y'),
    'Odjezd:       ' . $odjezd->format('j. n. Y'),
    'Počet nocí:   ' . $noci,
    'Počet hostů:  ' . $hostu,
    '',
    'Jméno:        ' . $jmeno,
    'E-mail:       ' . $email,
    'Telefon:      ' . ($telefon !== '' ? $telefon : 'neuveden'),
    'Jazyk webu:   ' . $jazyk,
    '',
    'Zpráva:',
    $zprava !== '' ? $zprava : '(bez zprávy)',
    '',
    '--',
    'Na tento e-mail stačí dát Odpovědět, odpověď půjde přímo hostovi.',
]);

$komu     = PRIJEMCE;
$subjekt  = predmet('Poptávka: ' . $vila['nazev'] . ', ' . $prijezd->format('j. n. Y') . ' – ' . $odjezd->format('j. n. Y') . ', ' . $jmeno);
$telo     = chunk_split(base64_encode($text));
$hlavicky = [
    'From'                      => 'Web Villa La Tejita <' . ODESILATEL . '>',
    'Reply-To'                  => $email,
    'MIME-Version'              => '1.0',
    'Content-Type'              => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64',
];

// některé hostingy nedovolí nastavit adresu odesílatele pátým parametrem, proto druhý pokus bez něj
$odeslano = @mail($komu, $subjekt, $telo, $hlavicky, '-f' . ODESILATEL) || @mail($komu, $subjekt, $telo, $hlavicky);
if (!$odeslano) {
    error_log('poptavka.php: funkce mail() poptávku neodeslala');
    konec(500, 'mail');
}
konec(200);
