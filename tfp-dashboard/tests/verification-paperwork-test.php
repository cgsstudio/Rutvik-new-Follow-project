<?php
// Run with PHP CLI from the repository root.
define('ABSPATH', __DIR__);
function __($text, $domain = '') { return $text; }
function esc_html($text) { return htmlspecialchars((string) $text, ENT_QUOTES, 'UTF-8'); }
function esc_attr($text) { return esc_html($text); }
function esc_html_e($text, $domain = '') { echo esc_html($text); }
function esc_attr_e($text, $domain = '') { echo esc_attr($text); }
function sanitize_html_class($value) { return preg_replace('/[^a-zA-Z0-9_-]/', '', $value); }
function get_post_meta($id, $key, $single) { return $key === '_date_issued' ? '2026-01-11' : ($id === 2 && $key === '_signed_at' ? '2026-01-12 10:00:00' : ''); }
function mysql2date($format, $date) { return date($format, strtotime($date)); }
function ensure($condition, $message) { if (!$condition) { fwrite(STDERR, "FAIL: $message\n"); exit(1); } }
$visible = [
    ['id' => 1, 'name' => '<User>', 'issue' => 'NDA', 'raw_status' => 'pending', 'user_id' => 11],
    ['id' => 2, 'name' => 'Signed User', 'issue' => 'Agreement', 'raw_status' => 'signed', 'user_id' => 12],
    ['id' => 3, 'name' => 'Unassigned', 'issue' => 'Form', 'raw_status' => 'pending', 'user_id' => 0],
];
ob_start(); require __DIR__ . '/../includes/admin/verification-paperwork.php'; $html = ob_get_clean();
ensure(strpos($html, '&lt;User&gt;') !== false, 'names escaped');
ensure(strpos($html, 'Jan 11, 2026') !== false, 'issued date shown');
ensure(strpos($html, 'Pending') !== false && strpos($html, 'Signed') !== false, 'real statuses shown');
ensure(substr_count($html, 'data-remind-id=') === 1 && strpos($html, 'data-remind-id="1"') !== false, 'reminders only for assigned unsigned eligible documents');
$visible = [];
ob_start(); require __DIR__ . '/../includes/admin/verification-paperwork.php'; $html = ob_get_clean();
ensure(strpos($html, 'No paperwork records are available.') !== false, 'empty state shown');
echo "Paperwork verification tests passed\n";
