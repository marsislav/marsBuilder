<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * MarsBuilder Pro – License System
 *
 * Офлайн валидация: ключът е HMAC-SHA256 подпис на domain-а.
 * Не е нужен сървър. Ключовете се генерират с generate-key.php.
 */

// ═══════════════════════════════════════════════════════════════
//  ПРОМЕНИ ТОВА → твоят таен код (минимум 32 символа, random)
//  Пази го в тайна! Ако го смениш, всички стари ключове спират.
// ═══════════════════════════════════════════════════════════════
define( 'MARS_LICENSE_SECRET', 'xK9#mP2$qR7@nL4&wJ6!vH8*cF3^tB5_' );
define( 'MARS_LICENSE_PRODUCT', 'marsbuilder-pro-v13' );
define( 'MARS_LICENSE_OPTION',  'marsbuilder_license_key' );
define( 'MARS_LICENSE_STATUS',  'marsbuilder_license_status' );

/* ── Admin Menu ─────────────────────────────────────────── */
add_action( 'admin_menu', 'mars_license_menu' );
function mars_license_menu() {
    add_submenu_page(
        'options-general.php',
        'MarsBuilder Pro — License',
        'MarsBuilder License',
        'manage_options',
        'marsbuilder-license',
        'mars_license_page'
    );
}

/* ── Activation Page ──────────────────────────────── */
function mars_license_page() {
    $key    = get_option( MARS_LICENSE_OPTION, '' );
    $status = get_option( MARS_LICENSE_STATUS, 'inactive' );
    $active = ( $status === 'active' );
    $msg    = '';

    if ( isset( $_POST['mars_save_license'] ) && check_admin_referer( 'mars_license_nonce' ) ) {
        $new_key = strtoupper( sanitize_text_field( wp_unslash( $_POST['mars_license_key'] ?? '' ) ) );
        $new_key = preg_replace( '/[^A-Z0-9]/', '', $new_key ); // strip dashes for validation
        $result  = mars_validate_license( $new_key );
        if ( $result === 'valid' ) {
            update_option( MARS_LICENSE_OPTION, $new_key );
            update_option( MARS_LICENSE_STATUS, 'active' );
            $active = true;
            $status = 'active';
            $key    = $new_key;
            $msg    = '<div class="notice notice-success inline"><p>&#10003; License activated successfully!</p></div>';
        } elseif ( $result === 'domain_mismatch' ) {
            update_option( MARS_LICENSE_STATUS, 'invalid' );
            $msg = '<div class="notice notice-error inline"><p>&#10007; This key is for a different domain. Please contact support.</p></div>';
        } else {
            update_option( MARS_LICENSE_STATUS, 'invalid' );
            $msg = '<div class="notice notice-error inline"><p>&#10007; Invalid license key. Please double-check and try again.</p></div>';
        }
    }

    if ( isset( $_POST['mars_deactivate'] ) && check_admin_referer( 'mars_license_nonce' ) ) {
        delete_option( MARS_LICENSE_OPTION );
        delete_option( MARS_LICENSE_STATUS );
        $active = false;
        $status = 'inactive';
        $key    = '';
        $msg    = '<div class="notice notice-info inline"><p>License deactivated.</p></div>';
    }

    // Status badge
    if ( $status === 'active' ) {
        $badge = '<span style="background:#dcfce7;color:#166534;padding:4px 12px;border-radius:20px;font-weight:700;font-size:13px;">&#10003; Active</span>';
    } elseif ( $status === 'invalid' ) {
        $badge = '<span style="background:#fee2e2;color:#991b1b;padding:4px 12px;border-radius:20px;font-weight:700;font-size:13px;">&#10007; Invalid</span>';
    } else {
        $badge = '<span style="background:#f3f4f6;color:#6b7280;padding:4px 12px;border-radius:20px;font-weight:600;font-size:13px;">&ndash; Inactive</span>';
    }

    $domain = mars_get_domain();
    ?>
    <div class="wrap">
        <h1>🚀 MarsBuilder Pro &mdash; License</h1>
        <?php echo wp_kses_post( $msg ); ?>

        <div style="max-width:620px;background:#fff;padding:30px 35px;border-radius:10px;border:1px solid #e5e7eb;margin-top:20px;box-shadow:0 1px 3px rgba(0,0,0,.06);">

            <table class="form-table" style="margin-bottom:0;">
                <tr>
                    <th style="width:160px;">Status</th>
                    <td><?php echo wp_kses_post( $badge ); ?></td>
                </tr>
                <tr>
                    <th>Domain</th>
                    <td><code><?php echo esc_html( $domain ); ?></code></td>
                </tr>
                <tr>
                    <th>Version</th>
                    <td><?php echo esc_html( MARS_PB_VERSION ); ?></td>
                </tr>
            </table>

            <hr style="margin:24px 0;">

            <form method="post">
                <?php wp_nonce_field( 'mars_license_nonce' ); ?>
                <table class="form-table">
                    <tr>
                        <th><label for="mars_license_key">License Key</label></th>
                        <td>
                            <?php if ( $active ) : ?>
                                <code style="font-size:15px;letter-spacing:2px;"><?php echo esc_html( mars_mask_key( $key ) ); ?></code>
                                <input type="hidden" name="mars_license_key" value="<?php echo esc_attr( $key ); ?>">
                            <?php else : ?>
                                <input type="text"
                                       id="mars_license_key"
                                       name="mars_license_key"
                                       value="<?php echo esc_attr( $key ); ?>"
                                       class="regular-text"
                                       placeholder="XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
                                       style="font-family:monospace;letter-spacing:1px;"
                                       autocomplete="off" />
                                <p class="description" style="margin-top:6px;">
                                    Enter the 32-character key you received after purchase.
                                    <a href="https://marsislav.net/marsbuilder-pro" target="_blank">Buy a license &rarr;</a>
                                </p>
                            <?php endif; ?>
                        </td>
                    </tr>
                </table>

                <p class="submit" style="margin-top:10px;">
                    <?php if ( ! $active ) : ?>
                        <input type="submit" name="mars_save_license" class="button button-primary button-large"
                               value="&#9889; Activate License" />
                    <?php else : ?>
                        <input type="submit" name="mars_deactivate" class="button button-secondary"
                               value="Deactivate" />
                    <?php endif; ?>
                </p>
            </form>
        </div>

        <?php if ( ! $active ) : ?>
        <div class="notice notice-warning" style="max-width:620px;margin-top:20px;">
            <p>
                <strong>MarsBuilder Pro</strong> is running without an active license.
                Support and automatic updates require a valid license key.<br>
                <a href="https://marsislav.net/marsbuilder-pro" target="_blank">&#8594; Get a license</a>
            </p>
        </div>
        <?php endif; ?>
    </div>
    <?php
}

/* ── License Validation ──────────────────────────────────── */
function mars_validate_license( string $raw_key ): string {
    if ( strlen( $raw_key ) < 16 ) {
        return 'invalid';
    }

    $domain        = mars_get_domain();
    $expected_any  = mars_generate_key_for_domain( $domain );
    $expected_www  = mars_generate_key_for_domain( 'www.' . $domain );
    $expected_bare = mars_generate_key_for_domain( preg_replace( '/^www\./', '', $domain ) );

    // Compare in constant time to prevent timing attacks
    if ( hash_equals( $expected_any, $raw_key ) ) { return 'valid'; }
    if ( hash_equals( $expected_www, $raw_key ) ) { return 'valid'; }
    if ( hash_equals( $expected_bare, $raw_key ) ) { return 'valid'; }

    // Check if the key looks structurally valid but for wrong domain
    if ( ctype_xdigit( $raw_key ) && strlen( $raw_key ) === 32 ) {
        return 'domain_mismatch';
    }

    return 'invalid';
}

/* ── Key Generation ───────────────────────── */
function mars_generate_key_for_domain( string $domain ): string {
    $payload = strtolower( trim( $domain ) ) . '|' . MARS_LICENSE_PRODUCT;
    $hash    = hash_hmac( 'sha256', $payload, MARS_LICENSE_SECRET );
    return strtoupper( substr( $hash, 0, 32 ) ); // 32 hex chars
}

/* ── Helper Functions ─────────────────────────────────────── */
function mars_get_domain(): string {
    $url = get_site_url();
    $host = wp_parse_url( $url, PHP_URL_HOST );
    return strtolower( $host ?? $url );
}

function mars_mask_key( string $key ): string {
    if ( strlen( $key ) < 8 ) { return str_repeat( '*', strlen( $key ) ); }
    return str_repeat( '*', strlen( $key ) - 8 ) . substr( $key, -8 );
}

/* ── Admin Notice ────────────────────────────────────────── */
add_action( 'admin_notices', 'mars_license_admin_notice' );
function mars_license_admin_notice() {
    if ( ! current_user_can( 'manage_options' ) ) { return; }
    if ( get_option( MARS_LICENSE_STATUS ) === 'active' ) { return; }
    if ( isset( $_GET['page'] ) && $_GET['page'] === 'marsbuilder-license' ) { return; }

    $url = admin_url( 'options-general.php?page=marsbuilder-license' );
    echo '<div class="notice notice-info is-dismissible"><p>';
    echo '🚀 <strong>MarsBuilder Pro</strong>: ';
    echo 'Enter your license key to enable support and automatic updates. ';
    echo '<a href="' . esc_url( $url ) . '">Activate now &rarr;</a>';
    echo '</p></div>';
}
