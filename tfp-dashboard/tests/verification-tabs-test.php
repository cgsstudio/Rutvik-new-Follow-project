<?php
// Run with PHP CLI from the repository root.
define('ABSPATH', __DIR__);
function add_action($name, $callback) {}
function current_user_can($capability) { return true; }
function get_posts($args) { return []; }
function __($text, $domain = '') { return $text; }
function esc_html($text) { return htmlspecialchars((string) $text, ENT_QUOTES, 'UTF-8'); }
function esc_attr($text) { return esc_html($text); }
function esc_url($text) { return esc_html($text); }
function esc_html_e($text, $domain = '') { echo esc_html($text); }
function esc_attr_e($text, $domain = '') { echo esc_attr($text); }
function sanitize_key($text) { return preg_replace('/[^a-z0-9_\-]/', '', strtolower($text)); }
function wp_unslash($value) { return $value; }
function number_format_i18n($value) { return (string) $value; }
function admin_url($path = '') { return 'https://example.test/wp-admin/' . $path; }
function wp_create_nonce($action) { return 'test-nonce'; }
function tfp_admin_dashboard_page_url() { return 'https://example.test/admin/'; }
function add_query_arg($args, $url) { return $url . '?' . http_build_query($args); }
function ensure($condition, $message) { if (!$condition) { fwrite(STDERR, "FAIL: $message\n"); exit(1); } }
require __DIR__ . '/../includes/admin/verification.php';
$_GET['verification_category'] = 'identity';
ob_start(); tfp_admin_verification_render(); $identity = ob_get_clean();
ensure(strpos($identity, 'Identity Verification (KYC)') !== false, 'Identity tab renders requested heading');
ensure(strpos($identity, 'OCR Score') !== false && strpos($identity, 'AML Check') !== false, 'Identity columns render, including when no records exist');
ensure(strpos($identity, 'Outstanding Exceptions') === false, 'Identity tab does not render ledger panel');
$_GET['verification_category'] = 'paperwork';
ob_start(); tfp_admin_verification_render(); $paperwork = ob_get_clean();
ensure(strpos($paperwork, 'Paperwork &amp; Signature Tracking') !== false, 'Paperwork tab renders requested heading');
ensure(strpos($paperwork, 'Person') !== false && strpos($paperwork, 'Document') !== false && strpos($paperwork, 'Issued') !== false && strpos($paperwork, 'Signed') !== false, 'Paperwork columns render with no records');
ensure(strpos($paperwork, 'Outstanding Exceptions') === false && strpos($paperwork, 'Identity Verification (KYC)') === false, 'Paperwork tab renders only its own panel');
$_GET['verification_category'] = 'all';
ob_start(); tfp_admin_verification_render(); $ledger = ob_get_clean();
ensure(strpos($ledger, 'Outstanding Exceptions') !== false, 'Ledger panel is unchanged');
ensure(strpos($ledger, 'Identity Verification (KYC)') === false, 'Ledger does not render identity panel');
echo "Verification tab isolation tests passed\n";
