<?php
// Runs when the plugin is deleted from WordPress admin
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
    exit;
}
// Clean up any plugin options if added in future
delete_option( 'mars_builder_settings' );
