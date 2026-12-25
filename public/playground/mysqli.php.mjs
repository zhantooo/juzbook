/**
 * PHP-ге арналған mysqli және ескі mysql_* функциялары.
 *
 * Браузердегі PHP-де нағыз MySQL сервері жоқ, сондықтан бұл функциялар
 * mysql.mjs ішіндегі оқу серверіне сұраныс жібереді. Атаулары мен әрекеті
 * оқулықтағы кодпен бірдей: оқушы жазған код кейін нақты серверде де жүреді.
 */
export const MYSQLI_PRELUDE = String.raw`
const MYSQLI_ASSOC = 1; const MYSQLI_NUM = 2; const MYSQLI_BOTH = 3;
const MYSQL_ASSOC = 1; const MYSQL_NUM = 2; const MYSQL_BOTH = 3;

final class JzBridge {
  public static $js; public static $connectErrno = 0; public static $connectError = null; public static $last = null;
  public static function call(string $method, array $args) {
    $reply = self::$js->__juzMysql(json_encode([$method, $args], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE));
    return json_decode($reply, true);
  }
}

class mysqli_result {
  public $num_rows = 0; public $field_count = 0; private $position = 0;
  public function __construct(private array $columns, private array $rows, private bool $asText = true) {
    $this->num_rows = count($rows); $this->field_count = count($columns);
  }
  private function next() {
    if ($this->position >= count($this->rows)) return null;
    $row = $this->rows[$this->position++];
    return $this->asText ? array_map(fn($v) => $v === null ? null : (string) $v, $row) : $row;
  }
  public function fetch_row() { return $this->next(); }
  public function fetch_assoc() { $row = $this->next(); return $row === null ? null : array_combine($this->columns, $row); }
  public function fetch_array($mode = MYSQLI_BOTH) {
    $row = $this->next(); if ($row === null) return null;
    $named = array_combine($this->columns, $row);
    return $mode === MYSQLI_ASSOC ? $named : ($mode === MYSQLI_NUM ? $row : $row + $named);
  }
  public function fetch_object() { $row = $this->fetch_assoc(); return $row === null ? null : (object) $row; }
  public function fetch_all($mode = MYSQLI_NUM) { $all = []; while ($row = $this->fetch_array($mode)) $all[] = $row; return $all; }
  public function data_seek($offset) { $this->position = $offset; return true; }
  public function free() {} public function close() {} public function free_result() {}
}

class mysqli_stmt {
  public $errno = 0; public $error = ''; public $affected_rows = 0; public $insert_id = 0; public $num_rows = 0;
  private array $params = []; private string $types = ''; private array $bound = []; private ?mysqli_result $result = null;
  public function __construct(private mysqli $link, private string $sql) {}
  public function bind_param(string $types, &...$vars) {
    if (strlen($types) !== count($vars) || count($vars) !== substr_count($this->sql, '?')) {
      trigger_error('mysqli_stmt::bind_param(): Number of variables does not match number of parameters', E_USER_WARNING); return false;
    }
    $this->types = $types; $this->params = [];
    foreach ($vars as &$var) $this->params[] = &$var;
    return true;
  }
  public function execute(?array $params = null) {
    $values = [];
    foreach ($params ?? $this->params as $i => $value) {
      $type = $this->types[$i] ?? 's';
      $values[] = $value === null ? null : ($type === 'i' ? (int) $value : ($type === 'd' ? (float) $value : (string) $value));
    }
    $reply = $this->link->send($this->sql, $values);
    $this->errno = $this->link->errno; $this->error = $this->link->error;
    if ($reply === false) return false;
    $this->affected_rows = $this->link->affected_rows; $this->insert_id = $this->link->insert_id;
    $this->result = isset($reply['columns']) ? new mysqli_result($reply['columns'], $reply['rows'], false) : null;
    $this->num_rows = $this->result->num_rows ?? 0;
    return true;
  }
  public function bind_result(&...$vars) { $this->bound = []; foreach ($vars as &$var) $this->bound[] = &$var; return true; }
  public function fetch() {
    $row = $this->result?->fetch_row(); if ($row === null) return null;
    foreach ($this->bound as $i => &$var) $var = $row[$i] ?? null;
    return true;
  }
  public function get_result() { return $this->result ?? false; }
  public function store_result() { return true; }
  public function free_result() {} public function close() { return true; }
}

class mysqli {
  public $connect_errno = 0; public $connect_error = null; public $errno = 0; public $error = ''; public $affected_rows = 0;
  public $insert_id = 0; public $host_info = 'localhost via TCP/IP'; public $server_info = '8.0'; private $id = null;
  public function __construct($host = null, $user = null, $password = null, $database = null, $port = null) {
    if (func_num_args() > 0) $this->real_connect($host, $user, $password, $database, $port);
  }
  public function real_connect($host = 'localhost', $user = 'root', $password = '', $database = '', $port = 3306) {
    $reply = JzBridge::call('connect', [$host, $user, $password, $database]);
    $this->connect_errno = JzBridge::$connectErrno = $reply['errno'] ?? 0;
    $this->connect_error = JzBridge::$connectError = $reply['error'] ?? null;
    $this->id = $reply['id'] ?? null;
    return $this->id !== null;
  }
  public function send(string $sql, array $params = []) {
    if ($this->id === null) throw new Error('mysqli object is already closed');
    $reply = JzBridge::call('query', [$this->id, $sql, $params]);
    $this->errno = $reply['errno'] ?? 0; $this->error = $reply['error'] ?? '';
    if ($this->errno) return false;
    $this->affected_rows = $reply['affected'] ?? count($reply['rows'] ?? []); $this->insert_id = $reply['insertId'] ?? 0;
    return $reply;
  }
  public function query(string $sql, $mode = 0) {
    $reply = $this->send($sql); if ($reply === false) return false;
    return isset($reply['columns']) ? new mysqli_result($reply['columns'], $reply['rows']) : true;
  }
  public function prepare(string $sql) {
    $reply = JzBridge::call('prepare', [$this->id, $sql]);
    $this->errno = $reply['errno'] ?? 0; $this->error = $reply['error'] ?? '';
    return $this->errno ? false : new mysqli_stmt($this, $sql);
  }
  public function select_db(string $name) {
    $reply = JzBridge::call('select', [$this->id, $name]);
    $this->errno = $reply['errno'] ?? 0; $this->error = $reply['error'] ?? '';
    return !$this->errno;
  }
  public function set_charset($charset) { return true; }
  public function character_set_name() { return 'utf8mb4'; }
  public function real_escape_string($text) { return strtr((string) $text, ["\\" => "\\\\", "'" => "\\'", '"' => '\\"', "\n" => "\\n", "\r" => "\\r"]); }
  public function escape_string($text) { return $this->real_escape_string($text); }
  public function begin_transaction() { return $this->query('START TRANSACTION'); }
  public function commit() { return $this->query('COMMIT'); }
  public function rollback() { return $this->query('ROLLBACK'); }
  public function ping() { return $this->id !== null; }
  public function close() { $this->id = null; return true; }
}

function mysqli_report($flags) { return true; }
function mysqli_connect($h = null, $u = null, $p = null, $d = null, $port = null) { $link = new mysqli($h, $u, $p, $d ?? '', $port); return $link->connect_errno ? false : $link; }
function mysqli_connect_errno() { return JzBridge::$connectErrno; }
function mysqli_connect_error() { return JzBridge::$connectError; }
function mysqli_select_db($l, $d) { return $l->select_db($d); }
function mysqli_set_charset($l, $c) { return true; }
function mysqli_query($l, $q) { return $l->query($q); }
function mysqli_prepare($l, $q) { return $l->prepare($q); }
function mysqli_stmt_bind_param($s, $t, &...$v) { return $s->bind_param($t, ...$v); }
function mysqli_stmt_execute($s) { return $s->execute(); }
function mysqli_stmt_bind_result($s, &...$v) { return $s->bind_result(...$v); }
function mysqli_stmt_fetch($s) { return $s->fetch(); }
function mysqli_stmt_close($s) { return $s->close(); }
function mysqli_fetch_assoc($r) { return $r->fetch_assoc(); }
function mysqli_fetch_row($r) { return $r->fetch_row(); }
function mysqli_fetch_array($r, $m = MYSQLI_BOTH) { return $r->fetch_array($m); }
function mysqli_fetch_all($r, $m = MYSQLI_NUM) { return $r->fetch_all($m); }
function mysqli_fetch_object($r) { return $r->fetch_object(); }
function mysqli_num_rows($r) { return $r->num_rows; }
function mysqli_free_result($r) { $r->free(); }
function mysqli_affected_rows($l) { return $l->affected_rows; }
function mysqli_insert_id($l) { return $l->insert_id; }
function mysqli_errno($l) { return $l->errno; }
function mysqli_error($l) { return $l->error; }
function mysqli_real_escape_string($l, $t) { return $l->real_escape_string($t); }
function mysqli_close($l) { return $l->close(); }

function mysql_connect($h = 'localhost', $u = 'root', $p = '') { $link = new mysqli($h, $u, $p, ''); if ($link->connect_errno) return false; return JzBridge::$last = $link; }
function mysql_error($l = null) { $l = $l ?: JzBridge::$last; return $l ? $l->error : (string) JzBridge::$connectError; }
function mysql_errno($l = null) { $l = $l ?: JzBridge::$last; return $l ? $l->errno : JzBridge::$connectErrno; }
function mysql_select_db($d, $l = null) { return ($l ?: JzBridge::$last)->select_db($d); }
function mysql_query($q, $l = null) { $l = $l ?: JzBridge::$last; if (!$l) { trigger_error('mysql_query(): no connection', E_USER_WARNING); return false; } return $l->query($q); }
function mysql_fetch_array($r, $m = MYSQL_BOTH) { return $r->fetch_array($m) ?? false; }
function mysql_fetch_assoc($r) { return $r->fetch_assoc() ?? false; }
function mysql_fetch_row($r) { return $r->fetch_row() ?? false; }
function mysql_num_rows($r) { return $r->num_rows; }
function mysql_insert_id($l = null) { return ($l ?: JzBridge::$last)->insert_id; }
function mysql_affected_rows($l = null) { return ($l ?: JzBridge::$last)->affected_rows; }
function mysql_real_escape_string($t, $l = null) { return JzBridge::$last->real_escape_string($t); }
function mysql_free_result($r) { return true; }
function mysql_close($l = null) { return true; }
`;
