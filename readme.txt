=== Hub & Shape ===
Contributors: bjellandfoto
Requires at least: 7.0
Requires PHP: 8.2
Tested up to: 7.2
Stable tag: 1.3.0
License: GPL-3.0-or-later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Manage your business profile, shortcuts and notifications in a personal WordPress dashboard on your phone or computer.

== Description ==

Hub & Shape gives site administrators a personal workspace in WordPress. Open it from the admin menu or add it to your phone's home screen. The app interface is in Norwegian.

* Set up your personal and business profiles.
* Arrange your dashboard and choose the shortcuts you use most.
* Review notifications and optionally enable browser push on individual devices.
* Open compatible modules installed on the same site and see their status.

The included features work without extra modules, a paid plan or a separate Hub & Shape account. Other plugins handle their own features and permissions. WordPress manages plugin updates.

== Installation ==

1. On an HTTPS site, install and activate Two Factor (wordpress.org/plugins/two-factor/) before Hub & Shape. Keep an administrator session open.
2. Open Hub & Shape in the WordPress admin menu and sign in with your WordPress account if prompted.
3. Register an authenticator app in your WordPress profile. Save recovery codes securely and test in a private window before signing out. Passkeys require the optional WebAuthn Provider for Two Factor plugin. Sign in again with your password and second factor.
4. To use the app on your phone, open the installation guide and scan the QR code with your phone.

HTTPS is required. Use pretty permalinks for push notifications. Browser push requires HTTPS, a supported browser and OpenSSL with P-256 support on the server.

== Frequently Asked Questions ==

= Who can use the workspace? =

Only signed-in WordPress users with the manage_options capability, normally administrators.

= Do I have to enable notifications? =

No. You can keep browser push turned off and use the notification screen in the app.

= Where is my data stored? =

Two Factor manages verification on your WordPress site. Email codes alone do not unlock Hub. Disabling Hub does not disable the separate Two Factor plugin. The plugin uses WordPress authentication and stores profiles, preferences and notification state on your site. The browser stores local display and setup preferences. If you enable push, the site stores the subscription endpoint and a session association. You can disable push on the device. Include any use of push services in your site's privacy policy.

== External services ==

Optional Web Push is used only after the user enables notifications. The plugin stores browser subscription keys with the device endpoint. It sends an encrypted module notice (title, short message and opaque reference), encrypted test or empty update signal to the subscription endpoint supplied by the browser. No customer records, login passwords, product licenses, or business profile data are included in these requests. The endpoint, VAPID authorization and site URL are sent to the applicable provider. The service is not required for the other features of Hub & Shape.

* Google: https://policies.google.com/privacy and https://firebase.google.com/terms
* Mozilla: https://www.mozilla.org/privacy/ and https://www.mozilla.org/about/legal/terms/services/
* Apple: https://www.apple.com/legal/privacy/ and https://www.apple.com/legal/internet-services/
* Microsoft: https://privacy.microsoft.com/privacystatement and https://www.microsoft.com/servicesagreement

== Source and credits ==

The PHP, CSS and JavaScript files in this distribution are the editable source. No build step is required. The assets directory contains the dashboard styles, setup and installation scripts, workspace navigation, version notices, QR encoder, service worker and push controls.

The local browser QR encoder in assets/qr.js identifies Kazuhiko Arase's MIT-licensed QRCode for JavaScript, adapted from qrcode-terminal 0.12.0. The upstream project and its Apache-2.0 license and vendor notices are available at https://github.com/gtanner/qrcode-terminal and https://www.npmjs.com/package/qrcode-terminal/v/0.12.0. The original QR project is at https://github.com/kazuhikoarase/qrcode-generator. Bundled notices are in assets/QR-LICENSE.txt. The browser wrapper is modified for Hub & Shape and runs locally.
QR codes are generated locally in your browser.

Local decoder: ZXing JS @zxing/library 0.21.3 (Apache 2.0, ZXing authors), https://github.com/zxing-js/library and ts-custom-error (MIT). Licences and build entry are under assets/decoder. To rebuild, copy entry.txt to entry.js, install @zxing/library@0.21.3 and esbuild@0.25.5 and run esbuild entry.js --bundle --format=iife --global-name=BFBHLocalDecoder --target=es2020 --legal-comments=eof --outfile=reader.js. No external scanning service is used.

== Screenshots ==

1. Set up your workspace in Norwegian.
2. Personalize your dashboard.
3. Review sign-in and notification settings.

== Changelog ==

= 1.3.0 =
* Add protected sign-in, device settings and shared notification controls for compatible modules.
