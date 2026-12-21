<?php
if (!defined('ABSPATH')) exit;
/** Render QR placeholders; local bundled JavaScript draws the code without network requests. */
final class BFBH_Local_QR {
 public static function render($url){
  echo '<div class="bfbh-local-qr"><canvas hidden class="bfbh-qr-image" data-bfbh-qr="'.esc_attr($url).'" role="img" aria-label="QR-kode til Hub & Shape"></canvas><p><a href="'.esc_url($url).'">Åpne Hub & Shape på denne adressen</a></p></div>';
 }
}
