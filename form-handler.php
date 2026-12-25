<?php

// Only run this code if the form was actually submitted
// If someone tries to visit this file directly in a browser, send them back home
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.html');
    exit;
}

// Get a form field, or '' if it wasn't sent
// trim removes accidental spaces, strip_tags and htmlspecialchars remove any HTML
function field($name) {
    return htmlspecialchars(strip_tags(trim($_POST[$name] ?? '')));
}

$first_name = field('first_name');
$last_name  = field('last_name');
$company    = field('company');
$org_type   = field('org_type');
$message    = field('message');

// Email gets its own sanitizer since it has specific formatting rules
$email = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);

// Required fields: first name, last name, a valid email and a message
$valid = !empty($first_name)
    && !empty($last_name)
    && filter_var($email, FILTER_VALIDATE_EMAIL)
    && !empty($message);

$sent = false;

if ($valid) {
    $to      = 'info@sageeducon.com';
    $subject = 'New inquiry from ' . $first_name . ' ' . $last_name;

    // The body of the email Lisa will receive
    $body  = "You have a new inquiry from the Sage Education Consulting website.\n\n";
    $body .= "-------------------------------------------\n";
    $body .= "Name:              " . $first_name . " " . $last_name . "\n";
    $body .= "Email:             " . $email      . "\n";
    $body .= "Organization:      " . $company    . "\n";
    $body .= "Organization Type: " . $org_type   . "\n";
    $body .= "-------------------------------------------\n\n";
    $body .= "Message:\n" . $message . "\n";

    // Reply-To means Lisa can hit Reply and it goes to the person who submitted
    $headers  = 'From: website@sageeducon.com'  . "\r\n";
    $headers .= 'Reply-To: ' . $email           . "\r\n";
    $headers .= 'X-Mailer: PHP/' . phpversion() . "\r\n";

    $sent = mail($to, $subject, $body, $headers);
}

// Send the visitor back to the home page, where script.js shows the result
header('Location: index.html?sent=' . ($sent ? 'true' : 'error'));
exit;
