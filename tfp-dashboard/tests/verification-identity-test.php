<?php
// Run with PHP CLI from the repository root.
define('ABSPATH', __DIR__);
function esc_html_e($text, $domain = '') { echo htmlspecialchars($text, ENT_QUOTES, 'UTF-8'); }
function esc_attr_e($text, $domain = '') { echo htmlspecialchars($text, ENT_QUOTES, 'UTF-8'); }
function esc_html($text) { return htmlspecialchars($text, ENT_QUOTES, 'UTF-8'); }
function esc_url($text) { return htmlspecialchars($text, ENT_QUOTES, 'UTF-8'); }
function identity_check($condition, $message) { if (!$condition) { fwrite(STDERR, "FAIL: $message\n"); exit(1); } }
$visible = [['name' => '<Test User>', 'priority' => 'Passport', 'url' => 'https://example.com/edit']];
ob_start(); require __DIR__ . '/../includes/admin/verification-identity.php'; $html = ob_get_clean();
identity_check(strpos($html, '&lt;Test User&gt;') !== false, 'names are escaped');
identity_check(strpos($html, 'Passport') !== false && strpos($html, 'Review ID') !== false, 'record and review link render');
identity_check(strpos($html, 'OCR score not available') !== false && strpos($html, 'AML check not available') !== false, 'unavailable verification data is not fabricated');
$visible = [];
ob_start(); require __DIR__ . '/../includes/admin/verification-identity.php'; $html = ob_get_clean();
identity_check(strpos($html, 'No identity verification records are available.') !== false, 'empty state renders');
echo "Identity verification template tests passed\n";
