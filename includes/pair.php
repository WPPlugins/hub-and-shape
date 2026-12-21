<?php defined('ABSPATH')||exit;
add_action('admin_enqueue_scripts',static function($screen){
 if($screen!=='profile.php'||BFBH_Access::query('hs_pair')!=='1'||!is_ssl()||!current_user_can('manage_options'))return;
 $base=plugins_url('assets/',dirname(__DIR__).'/hub-and-shape.php');
 wp_enqueue_style('hs-pair',$base.'pair.css',[],BFBH_Business_Hub::VERSION);
 wp_enqueue_script('hs-pair',$base.'pair.js',[],BFBH_Business_Hub::VERSION,true);
 $user=wp_get_current_user();
 $configured=in_array('totp',BFBH_Access::methods($user),true);
 $offer=defined('TWO_FACTOR_VERSION')&&TWO_FACTOR_VERSION==='0.17.0'&&is_callable(['Two_Factor_Backup_Codes','codes_remaining_for_user'])&&!Two_Factor_Backup_Codes::codes_remaining_for_user($user);
 wp_localize_script('hs-pair','hsPair',['back'=>BFBH_Business_Hub::url(),'configured'=>$configured?'yes':'no','offer'=>$offer?'yes':'no','host'=>wp_parse_url(home_url(),PHP_URL_HOST)]);
});
