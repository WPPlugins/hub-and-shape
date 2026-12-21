<?php
/**
 * Plugin Name: Hub & Shape
 * Description: Samle bedriftsprofil, snarveier og varsler i en egen app for WordPress-administratorer.
 * Version: 1.3.0
 * Author: Bjelland Foto
 * Requires at least: 7.0
 * Requires Plugins: two-factor
 * Requires PHP: 8.2
 * License: GPL-3.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: hub-and-shape
 */
if (!defined('ABSPATH')) exit;
require_once __DIR__.'/includes/access.php';
require_once __DIR__.'/includes/session.php';
require_once __DIR__.'/includes/privacy.php';
require_once __DIR__.'/includes/qr.php';
require_once __DIR__.'/includes/push.php';
require_once __DIR__.'/includes/modules.php';
require_once __DIR__.'/includes/core-v1.php';
require_once __DIR__.'/includes/module-cards.php';
require_once __DIR__.'/includes/versions.php';
require_once __DIR__.'/includes/workspace.php';
final class BFBH_Business_Hub {
 const VERSION = '1.3.0';
 const OPT = 'bfbh_settings';
 public static function boot() {
  BFBH_Web_Push::boot();
  add_action('wp_ajax_bfbh_save_positions',[BFBH_Modules::class,'save_positions']);
  add_action('admin_init',[__CLASS__,'clear_legacy_update_schedule']);
  add_action('admin_post_bfbh_admin_push_test',[BFBH_Web_Push::class,'admin_test']);
  add_action('admin_menu',[__CLASS__,'menu']);
  add_action('admin_init',[__CLASS__,'settings']);
  add_action('admin_enqueue_scripts',[__CLASS__,'admin_assets']);
  add_action('parse_request',[__CLASS__,'parse_app_request'],-9999);
  add_action('template_redirect',[__CLASS__,'route'],-9999);
  add_filter('query_vars',function($v){$v[]='bfbh_app';return $v;});
 }
 /** Interoperability flags used by existing cache/optimization plugins, only on the app route. */
 private static function prevent_cache(){
  // phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- Standard cache-plugin flags cannot be renamed; do not override existing definitions.
  if(!defined('DONOTCACHEPAGE')) define('DONOTCACHEPAGE',true);
  if(!defined('DONOTMINIFY')) define('DONOTMINIFY',true);
  if(!defined('DONOTCDN')) define('DONOTCDN',true);
  // phpcs:enable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound
 }
 public static function clear_legacy_update_schedule(){
  if(!BFBH_Access::allowed()||get_option('bfbh_public_update_schedule_cleaned')===self::VERSION)return;
  wp_clear_scheduled_hook('bfbh_module_update_check');wp_clear_scheduled_hook('bfbh_module_update_periodic');
  update_option('bfbh_public_update_schedule_cleaned',self::VERSION,false);
 }
 /** This plugin needs no activation-time database setup, rewrite flush or network requests. */
 public static function activate(){}
 /** Resolve only the existing app path, after WordPress has normalized the site's base path.
  * The query-string URL remains available with plain permalinks. No global rewrite changes are needed.
  */
 public static function parse_app_request($wp){
  $structure=get_option('permalink_structure');
  if($structure && isset($wp->request) && is_string($wp->request)){
   $path=trim($wp->request,'/');
   if($path==='business-hub'||($path==='index.php/business-hub'&&self::index_permalinks($structure))){
    $wp->query_vars=['bfbh_app'=>'1'];
   }
  }
  if(!empty($wp->query_vars['bfbh_app']))self::prevent_cache();
 }
 public static function deactivate(){
  BFBH_Web_Push::stop();
  wp_clear_scheduled_hook('bfbh_module_update_check');
  wp_clear_scheduled_hook('bfbh_module_update_periodic');
  // Remove only the exact legacy rule from earlier versions, without regenerating every rule.
  $rules=get_option('rewrite_rules');
  if(is_array($rules)&&isset($rules['^business-hub/?$'])&&$rules['^business-hub/?$']==='index.php?bfbh_app=1'){
   unset($rules['^business-hub/?$']);
   update_option('rewrite_rules',$rules);
  }
 }
 private static function index_permalinks($structure){return strpos(ltrim((string)$structure,'/'),'index.php/')===0;}
 public static function url(){
  $structure=get_option('permalink_structure');
  return $structure ? home_url(self::index_permalinks($structure)?'/index.php/business-hub/':'/business-hub/') : add_query_arg('bfbh_app','1',home_url('/'));
 }
 public static function options(){return wp_parse_args((array)get_option(self::OPT,[]),['name'=>get_bloginfo('name'),'accent'=>'#304a40','org_number'=>'','address'=>'','postcode'=>'','city'=>'','country'=>'','email'=>'','website'=>home_url('/')]);}
 private static function profile_fields(){return ['org_number'=>'Organisasjonsnummer','address'=>'Forretningsadresse','postcode'=>'Postnummer','city'=>'Poststed','country'=>'Land','email'=>'Bedriftens e-post','website'=>'Nettside'];}
 private static function valid_org_number($number){if(!preg_match('/^[0-9]{9}$/D',$number))return false;$weights=[3,2,7,6,5,4,3,2];$sum=0;foreach($weights as $i=>$weight)$sum+=(int)$number[$i]*$weight;$check=(11-$sum%11)%11;return $check<10&&$check===(int)$number[8];}
 private static function missing_profile($o){$missing=[];foreach(array_merge(['name'=>'Bedriftsnavn'],self::profile_fields()) as $key=>$label){if(trim((string)($o[$key]??''))==='')$missing[]=$label;}return $missing;}
 public static function allowed(){return is_user_logged_in() && BFBH_Access::allowed();}
 public static function settings(){register_setting('bfbh_group',self::OPT,['type'=>'array','sanitize_callback'=>function($v){$v=is_array($v)?$v:[];return array_replace(self::options(),['name'=>sanitize_text_field($v['name']??''),'accent'=>sanitize_hex_color($v['accent']??'')?:'#304a40']);}]);}
 private static $settings_hook;
 public static function logo_url(){return add_query_arg('ver',self::VERSION,plugin_dir_url(__FILE__).'assets/icon-192.png');}
 public static function menu(){
  $icon=add_query_arg('ver',self::VERSION,plugin_dir_url(__FILE__).'assets/admin-menu-icon.png');
  $home=add_menu_page('Hub & Shape','Hub & Shape','manage_options','bfbh',[__CLASS__,'admin'],$icon,58);
  add_submenu_page('bfbh','Hub & Shape','Oversikt','manage_options','bfbh');
  add_action('load-'.$home,static function(){
   if(self::allowed() && wp_safe_redirect(add_query_arg('bfbh_from','wp',self::url())))exit;
  });
  add_action('admin_menu',[__CLASS__,'finish_menu'],100);
 }
 // Modules register their own screen after the parent, at admin_menu priority 20.
 public static function module_page($title,$label,$capability,$slug,$callback){
  return add_submenu_page('bfbh',$title,$label,$capability,$slug,static function()use($callback){if(!BFBH_Access::allowed())wp_die('Passnøkkel kreves.','',['response'=>403]);call_user_func($callback);});
 }
 public static function finish_menu(){
  global $submenu;
  if(!self::allowed())return;
  if(!empty($submenu['bfbh'])){
   $items=array_values($submenu['bfbh']);
   $first=array_shift($items);
   usort($items,static function($a,$b){
    return strnatcasecmp(trim(wp_strip_all_tags($a[0])),trim(wp_strip_all_tags($b[0])));
   });
   $submenu['bfbh']=array_merge([$first],$items);
  }
  self::$settings_hook=add_submenu_page('bfbh','Hub & Shape – Innstillinger','Innstillinger','manage_options','bfbh-settings',[__CLASS__,'admin']);
 }
 public static function admin_assets($hook){
  if(!self::allowed() || !self::$settings_hook || $hook!==self::$settings_hook)return;
  $asset=plugin_dir_url(__FILE__).'assets/';
  wp_enqueue_style('bfbh-admin-style',$asset.'admin.css',[],self::VERSION);
  wp_enqueue_script('bfbh-qr',$asset.'qr.js',[],self::VERSION,true);
  wp_enqueue_script('bfbh-admin',$asset.'admin.js',['bfbh-qr'],self::VERSION,true);
 }
 public static function admin(){if(!self::allowed())return;$o=self::options(); ?>
 <div class="wrap"><h1><img src="<?php echo esc_url(add_query_arg('ver',self::VERSION,plugin_dir_url(__FILE__).'assets/icon-192.png')); ?>" width="42" height="42" alt="" class="bfbh-settings-logo">Hub &amp; Shape <small class="bfbh-settings-version"><?php echo esc_html(self::VERSION); ?></small></h1><p>Shape your business. Your way.<br><small>Developed by Bjelland Foto</small></p><div class="bfbh-settings-panel"><h2>Åpne appen</h2><p>Bruk WordPress-kontoen din. Kun administratorer har tilgang.</p><p><a class="button button-primary" href="<?php echo esc_url(self::url()); ?>">Åpne Hub &amp; Shape</a></p><hr><h2>Del Hub &amp; Shape</h2><p>Dette er den offentlige adressen til velkomstsiden på denne nettsiden. Del den med autoriserte brukere på denne nettsiden. Offentlig registrering er ikke åpnet.</p><p><label for="bfbh-share-url"><strong>Appadresse</strong></label></p><p><input type="url" id="bfbh-share-url" class="large-text" readonly value="<?php echo esc_attr(self::url()); ?>"></p><p><button type="button" class="button button-primary" id="bfbh-copy-url">Kopier lenke</button> <a class="button" href="<?php echo esc_url(self::url()); ?>" target="_blank" rel="noopener noreferrer">Åpne velkomstsiden</a></p><p id="bfbh-copy-result" role="status"></p><?php BFBH_Local_QR::render(self::url()); ?><p class="description">Åpne i et privat nettleservindu for å se velkomstsiden uten å logge ut.</p><hr><h2>Integrasjoner</h2><p>Hub &amp; Shape viser moduler som er installert lokalt og tilgjengelige for administratoren.</p><p>Pushvarsler sendes via nettleserens varslingstjeneste. Ingen kundedata i varselinnholdet.</p><hr><?php BFBH_Web_Push::admin_panel(); ?><hr><h2>Utseende</h2><form method="post" action="options.php"><?php settings_fields('bfbh_group'); ?><table class="form-table"><tr><th><label for="bfbh_name">Bedriftsnavn</label></th><td><input class="regular-text" id="bfbh_name" name="bfbh_settings[name]" value="<?php echo esc_attr($o['name']); ?>"></td></tr><tr><th><label for="bfbh_accent">Profilfarge</label></th><td><input type="color" id="bfbh_accent" name="bfbh_settings[accent]" value="<?php echo esc_attr($o['accent']); ?>"></td></tr></table><?php submit_button('Lagre innstillinger'); ?></form></div></div><?php }
 public static function view($default){
  $allowed=$default==='home'?['home','modules','module','account','personal','business','account-modules','settings','install','help','notifications']:['welcome','login','public-install'];
  // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only navigation, sanitized and restricted to the allowed views below.
  $requested=isset($_GET['bfbh_view'])&&is_string($_GET['bfbh_view'])?sanitize_key(wp_unslash($_GET['bfbh_view'])):'';
  if($default!=='home'&&$requested==='install')return 'public-install';
  if($default==='home'&&$requested==='public-install')return 'install';
  return in_array($requested,$allowed,true)?$requested:$default;
 }
 public static function view_url($view){return add_query_arg('bfbh_view',$view,self::url());}
 /** The standalone app prints only its own enqueued assets, without loading theme assets. */
 public static function print_app_styles($accent){
  $accent=sanitize_hex_color($accent)?:'#304a40';
  wp_enqueue_style('bfbh-app',plugin_dir_url(__FILE__).'assets/app.css',[],self::VERSION);
  wp_add_inline_style('bfbh-app','body { --accent: '.$accent.'; }');
  wp_print_styles(['bfbh-app']);
 }
 public static function print_app_scripts($authenticated){
  $asset=plugin_dir_url(__FILE__).'assets/';
  $handles=[];
  if($authenticated){wp_enqueue_script('bfbh-scanner',$asset.'scanner.js',[],self::VERSION,false);$handles[]='bfbh-scanner';wp_enqueue_script('bfbh-workspace',$asset.'workspace.js',[],self::VERSION,false);wp_enqueue_script('bfbh-front-push',$asset.'push-0115.js',[],self::VERSION,false);wp_enqueue_script('bfbh-front-qr',$asset.'qr.js',[],self::VERSION,false);$handles=array_merge($handles,['bfbh-workspace','bfbh-front-push','bfbh-front-qr']);}
  wp_enqueue_script('bfbh-front-updates',$asset.'app-updates-0135.js',[],self::VERSION,false);
  wp_enqueue_script('bfbh-front-app',$asset.'app-109.js',['bfbh-front-updates'],self::VERSION,false);
  wp_print_scripts(array_merge($handles,['bfbh-front-updates','bfbh-front-app']));
 }
 public static function notice_list(){
  return apply_filters('bfbh_module_notices',BFBH_Versions::events(),get_current_user_id());
 }
 public static function snapshot($items){
  $ids=array_column($items,'id');sort($ids,SORT_STRING);
  return hash('sha256',wp_json_encode($ids));
 }
 public static function change_notices($action,$id,$snapshot){
  $uid=get_current_user_id();
  $all=self::notice_list();
  $state=(array)get_user_meta($uid,'bfbh_notification_state',true);
  $visible=array_filter($all,static function($n)use($state){return ($state[$n['id']]??'')!=='dismissed';});
  if($action==='notification_clear'&&(!$visible||!hash_equals(self::snapshot($visible),$snapshot)))return false;
  foreach($visible as $n){
   if(in_array($action,['notification_read_all','notification_clear'],true)||$n['id']===$id)
    $state[$n['id']]=in_array($action,['notification_clear','notification_dismiss'],true)?'dismissed':'read';
  }
  // Keep all active references, even when there are more than 100.
  $active=array_intersect_key($state,array_fill_keys(array_column($all,'id'),true));
  $state=$active+array_slice(array_diff_key($state,$active),-100,null,true);
  update_user_meta($uid,'bfbh_notification_state',$state);
  return get_user_meta($uid,'bfbh_notification_state',true)===$state;
 }
 public static function notifications(){
  $data=self::notice_list();
  $state=(array)get_user_meta(get_current_user_id(),'bfbh_notification_state',true);
  return array_values(array_filter(array_map(function($n)use($state){$n['read']=($state[$n['id']]??'')==='read';return $n;},$data),function($n)use($state){return ($state[$n['id']]??'')!=='dismissed';}));
 }
 // Only opaque references cross the login boundary. Resolve them with the current user's permissions.
 public static function notice_ref(){
  $raw=BFBH_Access::query('bfbh_open')?:BFBH_Access::query('bfbh_notice_ref');
  return is_string($raw)&&preg_match('/^[a-z0-9_-]{1,90}$/D',$raw)?$raw:'';
 }
 public static function notice_target($ref){
  if(!$ref||!self::allowed())return '';
  $matches=[];
  foreach(self::notifications() as $notice){
   if(($notice['id']??'')===$ref)$matches[]=$notice['open_url']??'';
  }
  if(count($matches)!==1||!is_string($matches[0]))return '';
  $url=wp_validate_redirect($matches[0],'');
  $site=wp_parse_url(self::url());
  $dst=wp_parse_url($url);
  if(!$dst||isset($dst['user'])||isset($dst['pass'])||strpos($url,chr(92))!==false)return '';
  foreach(['scheme','host','port'] as $part)if(($site[$part]??null)!==($dst[$part]??null))return '';
  parse_str($dst['query']??'',$query);
  if(isset($query['bfbh_notice_ref'])||isset($query['bfbh_open']))return '';
  return $url;
 }
 public static function route(){if(!get_query_var('bfbh_app'))return; self::prevent_cache(); nocache_headers(); $url=self::url(); $asset=plugin_dir_url(__FILE__).'assets/'; $mode=isset($_GET['bfbh_resource'])&&is_string($_GET['bfbh_resource'])?sanitize_key(wp_unslash($_GET['bfbh_resource'])):'';
 if(in_array($mode,['connect-pilot','invite-pilot','connection-test'],true)){status_header(404);exit;}


 $ref=self::notice_ref();
 if($mode==='' && isset($_GET['bfbh_open']) && self::allowed()){
  // Resolve the same action as the selected notice card, never the newest item.
  header('Referrer-Policy: no-referrer');
  $destination=self::notice_target($ref);
  if($destination && wp_safe_redirect($destination))exit;
  // Existing module handlers can also resolve a still-valid earlier reference.
  if($ref && wp_safe_redirect(add_query_arg('bfbh_notice_ref',$ref,$url)))exit;
 }
 if($mode==='' && isset($_GET['bfbh_notice_ref']) && self::allowed()){
  $destination=self::notice_target($ref);
  if($destination && wp_safe_redirect($destination))exit;
 }
 if($mode==='entry-state'){nocache_headers();wp_send_json(['marker'=>BFBH_Access::marker()]);}
 if($mode==='push'){BFBH_Web_Push::api();exit;}
 if($mode==='version'){header('Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0',true);header('Vary: Cookie',false);if(!self::allowed())wp_send_json(['hub_locked'=>true],403);BFBH_Web_Push::queue(5);wp_send_json(['session'=>BFBH_Core_V1::session_id(),'version'=>self::VERSION,'fingerprint'=>BFBH_Versions::fingerprint()]);}
 if($mode==='manifest'){status_header(200);header('Content-Type: application/manifest+json; charset=utf-8');echo wp_json_encode(['id'=>$url,'name'=>'Hub & Shape','short_name'=>'Hub & Shape','description'=>'Shape your business. Your way.','start_url'=>$url,'launch_handler'=>['client_mode'=>'auto'],'related_applications'=>[['platform'=>'webapp','url'=>add_query_arg('bfbh_resource','manifest',$url),'id'=>$url]],'scope'=>get_option('permalink_structure')?$url:home_url('/'),'display'=>'standalone','background_color'=>'#f4f3ef','theme_color'=>'#304a40','icons'=>[['src'=>add_query_arg('ver',self::VERSION,$asset.'app-icon-192.png'),'sizes'=>'192x192','type'=>'image/png','purpose'=>'any'],['src'=>add_query_arg('ver',self::VERSION,$asset.'app-icon-512.png'),'sizes'=>'512x512','type'=>'image/png','purpose'=>'any'],['src'=>add_query_arg('ver',self::VERSION,$asset.'app-icon-maskable.png'),'sizes'=>'512x512','type'=>'image/png','purpose'=>'maskable']]]);exit;}
 if($mode==='worker'){status_header(200);header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0',true);header('Content-Type: application/javascript; charset=utf-8');echo '/* Hub & Shape */' . "\n";echo 'const bfbhBuild='.wp_json_encode(self::VERSION).';const bfbhHome='.wp_json_encode($url).';const bfbhIcon='.wp_json_encode(add_query_arg('ver',self::VERSION,$asset.'icon-192.png')).';';echo 'importScripts('.wp_json_encode(add_query_arg('ver',self::VERSION,$asset.'worker-109.js'),JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT).');';exit;}
 if(!self::allowed()){
  if($mode===''&&sanitize_text_field(wp_unslash($_SERVER['REQUEST_METHOD']??''))==='GET')BFBH_Access::app();
  wp_die('Krever administrator og bekreftet tofaktorinnlogging. <a href="'.esc_url(admin_url('admin.php?page=bfbh-access')).'">Logg inn i Hub &amp; Shape</a>','',['response'=>403]);
 }
 $error='';

 if((isset($_SERVER['REQUEST_METHOD']) && is_string($_SERVER['REQUEST_METHOD']) ? sanitize_key(wp_unslash($_SERVER['REQUEST_METHOD'])) : '')==='post' && isset($_POST['bfbh_action'])) {
  $action=is_string($_POST['bfbh_action'])?sanitize_key(wp_unslash($_POST['bfbh_action'])):'';
  $nonce=isset($_POST['_bfbh_nonce']) && is_string($_POST['_bfbh_nonce']) ? sanitize_text_field(wp_unslash($_POST['_bfbh_nonce'])) : '';
  if(!wp_verify_nonce($nonce,'bfbh_'.$action)) { $error='Økten er utløpt. Oppdater siden og prøv igjen.'; }
  elseif($action==='push_choices'&&self::allowed()){BFBH_Core_V1::save();}
  elseif($action==='version_prefs'&&self::allowed()){BFBH_Versions::save();}
  elseif($action==='dashboard_save'&&self::allowed()){BFBH_Modules::save_dashboard();}
  elseif($action==='module_action'&&self::allowed()){BFBH_Modules::action();}
  elseif(in_array($action,['save_personal','save_business'],true) && self::allowed()){
   check_admin_referer('bfbh_'.$action,'_bfbh_nonce');
   $wizard=isset($_POST['bfbh_setup_return']) && is_string($_POST['bfbh_setup_return']) && sanitize_key(wp_unslash($_POST['bfbh_setup_return']))==='1';
   $fields=[];
   $keys=['bfbh_first','bfbh_last','bfbh_business_name','bfbh_business_accent'];
   foreach(array_keys(self::profile_fields()) as $key)$keys[]='bfbh_business_'.$key;
   foreach($keys as $key){
    $fields[$key]=isset($_POST[$key])&&is_string($_POST[$key])?sanitize_text_field(wp_unslash($_POST[$key])):'';
   }
   if($action==='save_personal'){
    $first=$fields['bfbh_first'];$last=$fields['bfbh_last'];
    if(strlen($first)>200||strlen($last)>200){$error='Navnet er for langt.';}
    else {$result=wp_update_user(['ID'=>get_current_user_id(),'first_name'=>$first,'last_name'=>$last]);if(is_wp_error($result))$error='Kunne ikke lagre profilen.';}
   }else{
    $name=$fields['bfbh_business_name'];$accent=sanitize_hex_color($fields['bfbh_business_accent']);
    if(!$name||strlen($name)>200||!$accent){$error='Skriv inn bedriftsnavn og en gyldig profilfarge.';}
    else {
     $profile=[];$existing=self::options();
     foreach(self::profile_fields() as $key=>$label){$profile[$key]=isset($_POST['bfbh_business_'.$key])?$fields['bfbh_business_'.$key]:$existing[$key];if(strlen($profile[$key])>500)$error='Et felt i bedriftsprofilen er for langt.';}
     if($profile['email']!==''&&!is_email($profile['email']))$error='Skriv inn en gyldig e-postadresse.';
     if($profile['website']!==''){
      $website=$profile['website'];if(!preg_match('~^[a-z][a-z0-9+.-]*://~i',$website))$website='https://'.$website;
      $parts=wp_parse_url($website);
      if(!$parts||empty($parts['host'])||!in_array(strtolower($parts['scheme']??''),['http','https'],true)||isset($parts['user'])||isset($parts['pass']))$error='Skriv inn en gyldig nettsideadresse.';
      else $profile['website']=esc_url_raw($website,['http','https']);
     }
     if(in_array(strtolower($profile['country']),['norge','norway','no'],true)&&$profile['org_number']!==''){
      $org=preg_replace('/\s+/','',$profile['org_number']);
      if(!self::valid_org_number($org))$error='Kontroller det norske organisasjonsnummeret (9 siffer).';else $profile['org_number']=$org;
     }
     if(!$error){$o=array_replace(self::options(),$profile,['name'=>$name,'accent'=>$accent]);update_option(self::OPT,$o);update_user_meta(get_current_user_id(),'bfbh_business_profile_ready','1');}
    }
   }
   if(!$error){wp_safe_redirect(add_query_arg(['bfbh_view'=>$wizard?'home':($action==='save_personal'?'personal':'business'),'bfbh_notice'=>$action==='save_personal'?'personal_saved':'business_saved','bfbh_setup'=>$wizard?'1':'0'],$url).($wizard?'':($action==='save_personal'?'#bfbh-personal-card':'#bfbh-business-card')));exit;}
   set_transient('bfbh_profile_error_'.get_current_user_id(),$error,60);
   wp_safe_redirect(add_query_arg(['bfbh_view'=>$wizard?'home':($action==='save_personal'?'personal':'business'),'bfbh_notice'=>'profile_error','bfbh_setup'=>$wizard?'1':'0'],$url));exit;
  }
  elseif($action==='logout' && is_user_logged_in()){wp_logout();wp_safe_redirect($url);exit;}
  elseif(in_array($action,['notification_read','notification_dismiss','notification_read_all','notification_clear'],true)&&self::allowed()){
   $id=isset($_POST['notification_id'])&&is_string($_POST['notification_id'])?sanitize_text_field(wp_unslash($_POST['notification_id'])):'';
   $snapshot=isset($_POST['snapshot'])&&is_string($_POST['snapshot'])?sanitize_key(wp_unslash($_POST['snapshot'])):'';
   $next=self::view_url('notifications');
   if($action==='notification_clear'&&sanitize_key(wp_unslash($_POST['confirm_clear']??''))!=='yes')wp_die('Bekreft sletting først.');
   $saved=self::change_notices($action,$id,$snapshot);
   if($action==='notification_clear')$next=add_query_arg('hs_cleared',$saved?'yes':'changed',$next);
   wp_safe_redirect($next);exit;
  }
 }
 if(!self::allowed())wp_die('Logg inn på nytt.','',['response'=>403]);
 BFBH_Web_Push::queue(5); $o=self::options(); $u=wp_get_current_user(); $view=isset($_GET['bfbh_notice_ref'])?'notifications':self::view('home'); if(isset($_GET['bfbh_notice'])&&is_string($_GET['bfbh_notice'])&&sanitize_key(wp_unslash($_GET['bfbh_notice']))==='profile_error'){$saved_error=get_transient('bfbh_profile_error_'.get_current_user_id());if(is_string($saved_error)){$error=$saved_error;delete_transient('bfbh_profile_error_'.get_current_user_id());}} $notifications=self::notifications();$unread=count(array_filter($notifications,function($n){return !$n['read'];})); status_header(200);header('Content-Type: text/html; charset=utf-8');header('Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0',true);header('Vary: Cookie',false);header('X-Robots-Tag: noindex, nofollow',true);header('X-Content-Type-Options: nosniff');header('X-Frame-Options: SAMEORIGIN');header('Referrer-Policy: same-origin');  ?>
 <!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=auto"><meta name="theme-color" content="#304a40"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="default"><title>Hub &amp; Shape</title><link rel="manifest" href="<?php echo esc_url(add_query_arg('bfbh_resource','manifest',$url)); ?>"><link rel="apple-touch-icon" href="<?php echo esc_url(add_query_arg('ver',self::VERSION,$asset.'app-icon-apple.png')); ?>"><?php self::print_app_styles($o['accent']); ?></head><body class="bfbh-app" data-session="<?php echo esc_attr(BFBH_Core_V1::session_id()); ?>" data-install-user="<?php echo esc_attr(get_current_user_id()); ?>" data-first-name="<?php echo esc_attr($u->first_name); ?>" data-business-ready="<?php echo esc_attr(get_user_meta(get_current_user_id(),'bfbh_business_profile_ready',true)); ?>" data-push-url="<?php echo esc_url(add_query_arg('bfbh_resource','push',$url)); ?>" data-push-nonce="<?php echo esc_attr(wp_create_nonce('bfbh_push')); ?>" data-version="<?php echo esc_attr(self::VERSION); ?>" data-module-fingerprint="<?php echo esc_attr(BFBH_Versions::fingerprint()); ?>" data-version-url="<?php echo esc_url(add_query_arg('bfbh_resource','version',$url)); ?>" data-worker="<?php echo esc_url(add_query_arg(['bfbh_resource'=>'worker','v'=>self::VERSION],$url)); ?>" data-scope="<?php echo esc_attr(get_option('permalink_structure')?$url:''); ?>">
 <?php BFBH_Device::monitor(); ?>
 <div id="bfbh-topbar" role="banner"><img src="<?php echo esc_url(add_query_arg('ver',self::VERSION,$asset.'icon-192.png')); ?>" alt="" width="42" height="42"><div><strong>Hub &amp; Shape</strong><small><?php echo esc_html($o['name']); ?></small></div>
 <?php
 $scan_keys=BFBH_Modules::access('sales')?['bfhs_order'=>32]:[];
 $scan_routes=[];
 foreach((array)apply_filters('bfbh_scan_modules_v1',[]) as $module=>$rule){
  if(!is_string($module)||!is_array($rule)||!BFBH_Modules::access($module))continue;
  $prefix=$rule['prefix']??'';
  $length=absint($rule['length']??0);
  $tab=$rule['tab']??'overview';
  if(!is_string($prefix)||!preg_match('/^(?!GK:)[A-Z][A-Z0-9]{1,14}:$/D',$prefix)||$length<1||$length>100)continue;
  if(!is_string($tab)||!preg_match('/^[a-z0-9_-]{1,48}$/D',$tab))continue;
  $entry=BFBH_Modules::get($module);
  $scan_routes[]=['prefix'=>$prefix,'length'=>$length,'name'=>sanitize_text_field($entry['name']??$module),'url'=>BFBH_Modules::url($module,$tab)];
 }
 $gift_url=BFBH_Modules::access('bjelland-gavekort')?BFBH_Modules::url('bjelland-gavekort','cards'):'';
 if($scan_keys||$gift_url||$scan_routes): ?>
 <button type="button" id="bfbh-scan" aria-label="Skann kode" title="Skann kode" aria-haspopup="dialog" aria-controls="bfbh-reader"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1v-4M7 8v8m3-8v8m4-8v8m3-8v8"/></svg></button>
 <?php endif; ?><span class="bfbh-tip-wrap"><button type="button" class="bfbh-ask" aria-label="Hjelp" aria-expanded="false" aria-controls="bfbh-top-tip" aria-describedby="bfbh-top-tip"><span aria-hidden="true">?</span></button><span id="bfbh-top-tip" role="tooltip" hidden><?php echo esc_html(['modules'=>'Under Mine moduler finner du modulene du kan bruke. Trykk på en modul for å åpne den.','notifications'=>'Her ser du nye meldinger og oppdateringer.','home'=>'Velg «Tilpass oversikten» for å velge hva du vil se på forsiden.'][$view]??'Du finner veiledning under Min side → Hjelp og kundeservice.'); ?></span></span></div><?php
 if($scan_keys||$gift_url||$scan_routes): ?>
 <dialog id="bfbh-reader" data-routes="<?php echo esc_attr(wp_json_encode($scan_routes)); ?>" aria-labelledby="bfbh-scan-title" data-gift="<?php echo esc_url($gift_url); ?>" data-home="<?php echo esc_url($url); ?>" data-api="<?php echo esc_url(admin_url('admin-ajax.php')); ?>" data-nonce="<?php echo esc_attr(isset($scan_keys['bfhs_order'])?wp_create_nonce('bfhs_sales'):''); ?>" data-keys="<?php echo esc_attr(wp_json_encode($scan_keys)); ?>" data-decoder="<?php echo esc_url(add_query_arg('ver',self::VERSION,$asset.'decoder/reader.js')); ?>">
 <div class="bfbh-scan-heading"><h2 id="bfbh-scan-title">Skann kode</h2><button type="button" data-close aria-label="Lukk">×</button></div>
 <video muted autoplay playsinline hidden></video><div class="hs-sight" aria-hidden="true"></div><button type="button" data-manual hidden>Skriv inn kode</button>
 <p role="status" aria-live="polite"></p>
 <div data-choices></div><button type="button" data-retry hidden>Start kameraet igjen</button>
 <form>
 <label for="bfbh-scan-input">Skriv inn kode eller lim inn QR-lenke</label>
 <input id="bfbh-scan-input" type="text" autocomplete="off" maxlength="1024" spellcheck="false" required>
 <div class="bfbh-scan-actions">
 <?php if($gift_url): ?><button type="submit" value="gift">Gavekort</button><?php endif; ?>
 <?php if(isset($scan_keys['bfhs_order'])): ?><button type="submit" value="sale">Sales</button><?php endif; ?>
 <?php if(!$gift_url&&!isset($scan_keys['bfhs_order'])): ?><button type="submit">Åpne</button><?php endif; ?>
 </div></form>
 </dialog><?php endif; ?><div id="bfbh-bottomnav" role="navigation" aria-label="Appmeny"><a data-view="home" href="<?php echo esc_url(self::view_url('home')); ?>" <?php if($view==='home')echo 'aria-current="page"'; ?>><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 12 3l9 7v10H3z M9 20v-7h6v7"/></svg></span>Oversikt</a><a data-view="modules" href="<?php echo esc_url(self::view_url('modules')); ?>" <?php if(in_array($view,['modules','module'],true))echo 'aria-current="page"'; ?>><span><img class="bfbh-nav-logo" width="29" height="29" alt="" src="<?php echo esc_url(self::logo_url()); ?>"></span>Moduler</a><a data-view="notifications" href="<?php echo esc_url(self::view_url('notifications')); ?>" <?php if($view==='notifications')echo 'aria-current="page"'; ?>><span class="bfbh-bell"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg><?php if($unread): ?><span class="bfbh-unread" aria-label="<?php echo esc_attr($unread.' uleste'); ?>"><?php echo esc_html($unread); ?></span><?php endif; ?></span>Varsler</a><a data-view="account" href="<?php echo esc_url(self::view_url('account')); ?>" <?php if(in_array($view,['account','personal','business','account-modules','settings','install','help'],true))echo 'aria-current="page"'; ?>><span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg></span>Min side</a></div><main id="bfbh-content"><?php if($error)echo '<p class="card error" role="alert">'.esc_html($error).'</p>'; ?><?php if(isset($_GET['bfbh_notice'])&&(!in_array($view,['personal','business'],true)||($_GET['bfbh_notice']==='profile_error'&&!$error))&&in_array($_GET['bfbh_notice'],['personal_saved','business_saved','profile_error'],true)): ?><p class="card" id="bfbh-profile-notice" role="status"><?php echo $_GET['bfbh_notice']==='profile_error'?'Kunne ikke lagre. Kontroller feltene og prøv igjen.':'Endringene er lagret.'; ?></p><?php endif; ?><?php BFBH_Workspace::guard(); ?><div id="bfbh-version-banner"  class="card" hidden role="status"><strong>Oppdatert app eller modul er klar</strong><p>Last inn den nye versjonen når du er ferdig med det du holder på med.</p><button id="bfbh-reload" type="button">Oppdater nå</button> <button id="bfbh-later" type="button">Senere</button></div><section id="home" class="view" <?php if($view!=='home')echo 'hidden'; ?>><aside id="bfbh-resume" class="card" hidden><h2>Fortsett der du slapp</h2><a class="bfbh-action"></a> <button type="button">Fjern</button></aside><p class="eyebrow">DIN ARBEIDSHVERDAG</p><h1 data-greeting data-name="<?php echo esc_attr($u->first_name); ?>"><?php echo $u->first_name ? esc_html('Hei, '.$u->first_name.'!') : 'Hei!'; ?></h1><p class="muted">Shape your business. Your way.</p><aside id="bfbh-onboard-install" class="card bfbh-onboard" hidden aria-labelledby="bfbh-onboard-title"><h2 id="bfbh-onboard-title">Vil du ha Hub &amp; Shape som app?</h2><p>Åpne Hub &amp; Shape direkte fra mobilen eller datamaskinen uten å gå via WordPress.</p><a id="bfbh-try-install" class="bfbh-action" href="<?php echo esc_url(self::view_url('install')); ?>">Vis meg hvordan</a><div class="bfbh-onboard-actions"><button type="button" id="bfbh-install-later">Kanskje senere</button><button type="button" id="bfbh-install-never">Ikke spør igjen</button></div><p class="muted">Du kan også installere appen senere fra Min side.</p></aside><aside id="bfbh-onboard-push" class="card bfbh-onboard" hidden aria-labelledby="bfbh-onboard-push-title"><h2 id="bfbh-onboard-push-title">Få beskjed når noe nytt skjer</h2><p>Valgfritt: Få beskjed om oppdateringer også når appen er lukket. Nettleserens varslingstjeneste mottar nettstedets adresse, enhetens abonnementsadresse og teknisk nettverksinformasjon. Du kan slå av varsler når som helst.</p><button type="button" id="bfbh-onboard-push-enable">Aktiver pushvarsler</button><p id="bfbh-onboard-push-status" role="status" aria-live="polite"></p><div class="bfbh-onboard-actions"><button type="button" id="bfbh-onboard-push-later">Kanskje senere</button><button type="button" id="bfbh-onboard-push-never">Ikke vis igjen</button></div><p class="muted">Du kan alltid endre valget under Innstillinger → Varsler.</p></aside><aside id="bfbh-setup" class="card bfbh-setup" hidden aria-labelledby="bfbh-setup-heading"><header class="bfbh-wiz-head"><h2 id="bfbh-setup-heading">Kom i gang med Hub &amp; Shape</h2><p id="bfbh-setup-count" aria-live="polite"></p></header><ol id="bfbh-wiz-progress" aria-label="Fremdrift"></ol><div class="bfbh-wiz-layout"><div id="bfbh-wiz-icon" aria-hidden="true"></div><div id="bfbh-setup-stage"><h3 id="bfbh-setup-stage-title" tabindex="-1"></h3><div id="bfbh-setup-slot"></div><p id="bfbh-setup-stage-status" role="status"></p></div></div><div class="bfbh-wiz-nav"><button type="button" id="bfbh-setup-back">← Tilbake</button><button type="button" id="bfbh-setup-next">Neste →</button></div></aside><aside id="bfbh-mobile-reminder" class="card bfbh-onboard" hidden><h2>Ta med Hub &amp; Shape på mobilen</h2><p>Få enkel tilgang og pushvarsler, også når du er på farten.</p><details><summary>Slik gjør du det</summary><p>Skann QR-koden med mobilkameraet, åpne appen og logg inn med samme konto.</p><?php BFBH_Local_QR::render(self::view_url('install')); ?><p><strong>iPhone:</strong> Safari → menyikonet med streker ved adressefeltet (eller tre prikker) → Del → Legg til på Hjem-skjerm. Åpne appen fra hjemskjermen og aktiver varsler.</p><p><strong>Android:</strong> Chrome → meny → Installer app eller Legg til på startskjerm. Åpne appen og aktiver varsler.</p><a href="<?php echo esc_url(self::view_url('install')); ?>">Se full installasjonsveiledning</a></details><button type="button" id="bfbh-mobile-dismiss">Ikke vis igjen på denne enheten</button></aside><?php if($view==='home'): ?><details class="bfbh-dashboard-config"><summary>Tilpass oversikten</summary><?php BFBH_Modules::dashboard_settings(true); ?></details><?php if(isset($_GET['dashboard_saved']))echo '<p role="status" class="muted">Oversikten er lagret.</p>';$boxes=BFBH_Modules::visible_boxes(); ?>
<?php if(count($boxes)>1): ?>
<div id="bfbh-arrange" hidden data-endpoint="<?php echo esc_url(admin_url('admin-ajax.php')); ?>" data-nonce="<?php echo esc_attr(wp_create_nonce('bfbh_positions')); ?>">
<button type="button" data-arrange-start>Flytt bokser</button>
<div data-arrange-editor hidden>
<p>Dra boksene på plass, eller velg nummeret du vil gi dem.</p>
<div class="bfbh-sort-list"></div>
<div class="bfbh-sort-actions"><button type="button" data-arrange-cancel>Avbryt</button><button type="button" data-arrange-save>Ferdig</button></div>
</div><span role="status" aria-live="polite"></span></div>
<?php endif; ?>
<div id="bfbh-boxes">
<?php foreach($boxes as $box_id=>$group):
 $box_name=$box_id===':welcome'?'Velkomstboks':($box_id===':shortcuts'?'Snarveier':$group[0]['name']); ?>
<div data-box-id="<?php echo esc_attr($box_id); ?>" data-box-name="<?php echo esc_attr($box_name); ?>">
<?php if($box_id===':welcome'): ?><div class="card"><div class="bfbh-dash-head"><h2>Velkommen til Hub &amp; Shape</h2><?php BFBH_Modules::hide_form('welcome'); ?></div><p>Her finner du verktøyene dine samlet på ett sted.</p><a class="bfbh-action" href="<?php echo esc_url(self::view_url('modules')); ?>">Se moduler</a></div><?php elseif($box_id===':shortcuts'): ?><div class="bfbh-dash-head"><h2>Snarveier</h2><?php BFBH_Modules::hide_form('shortcuts'); ?></div><div class="grid"><a class="tile" data-view="modules" href="<?php echo esc_url(self::view_url('modules')); ?>" <?php if(in_array($view,['modules','module'],true))echo 'aria-current="page"'; ?>><span aria-hidden="true"><img width="25" height="25" class="bfbh-shortcut-icon" alt="" src="<?php echo esc_url(self::logo_url()); ?>"></span>Moduler<small>Integrasjoner</small></a><a class="tile" data-view="settings" href="<?php echo esc_url(self::view_url('settings')); ?>" <?php if(in_array($view,['settings','install'],true))echo 'aria-current="page"'; ?>><span aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="m10 2 4 0 1 3 3 1 3-1 2 4-2 2v2l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-2L1 9l2-4 3 1 3-1z"/></svg></span>Innstillinger<small>Profil og installasjon</small></a></div><?php else: BFBH_Modules::dashboard($group); endif; ?>
</div><?php endforeach; ?></div><?php endif; ?></section>
 <section id="modules" class="view" <?php if($view!=='modules')echo 'hidden'; ?>><?php if($view==='modules')BFBH_Modules::overview(); ?></section><section id="module" class="view" <?php if($view!=='module')echo 'hidden'; ?>><?php if($view==='module')BFBH_Modules::render(); ?></section>
 <section id="install" class="view" <?php if($view!=='install')echo 'hidden'; ?>><a data-view="settings" href="<?php echo esc_url(self::view_url('settings')); ?>" <?php if(in_array($view,['settings','install'],true))echo 'aria-current="page"'; ?>>← Innstillinger</a><h1>Installer Hub &amp; Shape</h1><div class="card"><h2>Installer på denne enheten</h2><p id="installstatus">Bruk nettleserens installasjonsmeny dersom den er tilgjengelig.</p><button id="installbutton" hidden>Installer appen</button><p id="deviceguide" class="muted"></p><div class="bfbh-ios-help"><h3>Installer på iPhone eller iPad</h3><ol class="bfbh-install-guide bfbh-compact-guide"><li><span class="bfbh-step-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 11h16M4 16h10"/></svg></span><div><strong>Trykk på de tre strekene</strong><p>Ved adressefeltet i Safari. Hvis Del vises direkte, gå til steg 2.</p></div></li><li><span class="bfbh-step-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V2m-4 4 4-4 4 4M8 9H4v12h16V9h-4"/></svg></span><div><strong>Velg «Del»</strong></div></li><li><span class="bfbh-step-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></span><div><strong>Trykk på «Vis mer»</strong><p>Om nødvendig.</p></div></li><li><span class="bfbh-step-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/></svg></span><div><strong>Velg «Legg til på Hjem-skjerm»</strong><p>Bekreft med «Legg til».</p></div></li></ol><p class="bfbh-install-done">Åpne appen fra hjemskjermen.</p></div><div class="bfbh-mac-help"><h3>Mac</h3><p>I Safari: Arkiv → Legg til i Dock (på støttede macOS-versjoner). I Chrome: bruk nettleserens installasjonsmeny. Fest appen i Dock om ønskelig.</p></div><div class="bfbh-other-help"><h3>Android og PC</h3><p>Åpne i Chrome eller Edge og velg Installer app eller Legg til på startskjerm i nettlesermenyen.</p></div><p class="muted">Krever HTTPS og nettforbindelse. Appen lagrer ikke kundedata for frakoblet bruk.</p></div><div class="card" id="bfbh-mobile-qr"><h2>Ta med Hub &amp; Shape på mobilen</h2><p>Få varsler også når du er på farten. Skann QR-koden med mobilkameraet. Åpne adressen og følg installasjonsveiledningen.</p><?php BFBH_Local_QR::render(self::view_url('install')); ?><a class="address" href="<?php echo esc_url(self::view_url('install')); ?>"><?php echo esc_html(self::view_url('install')); ?></a><button id="copy" type="button">Kopier appadresse</button><button id="share" type="button" hidden>Del appadresse</button><p id="copystatus" role="status"></p></div></section>
 <section id="notifications" class="view" <?php if($view!=='notifications')echo 'hidden'; ?>><h1>Varsler</h1><?php if(isset($_GET['bfbh_push_open'])&&!isset($_GET['bfbh_notice_ref'])): ?><p role="status">Dette varselet mangler en direkte lenke. Velg riktig varsel nedenfor.</p><?php endif; ?><?php if(isset($_GET['bfbh_notice_ref'])): ?><p role="status">Kunne ikke åpne dette varselet. Det kan ha utløpt, eller du kan være logget inn med en annen konto.</p><?php endif; ?><?php if(isset($_GET['hs_cleared'])): ?><p role="status" class="hs-feedback"><?php echo $_GET['hs_cleared']==='yes'?'Varslene er slettet fra listen din.':'Listen kan ha endret seg. Se gjennom varslene og prøv igjen.'; ?></p><?php endif; ?><aside class="card bfbh-setup" id="bfbh-setup-tip" hidden><h2>Tips til oppsettet</h2><p id="bfbh-setup-tip-text"></p><div class="bfbh-onboard-actions"><button type="button" id="bfbh-setup-tip-open">Fortsett oppsettet</button><button type="button" id="bfbh-setup-tip-dismiss">Skjul tipset</button></div></aside><div class="hs-notice-tools"><?php if($unread): ?><form method="post" action="<?php echo esc_url(self::view_url('notifications')); ?>"><?php wp_nonce_field('bfbh_notification_read_all','_bfbh_nonce'); ?><button name="bfbh_action" value="notification_read_all">Marker alle som lest</button></form><?php endif; ?><?php if($notifications): ?>
<details class="hs-clear"><summary>Slett alle varsler</summary>
<form method="post" action="<?php echo esc_url(self::view_url('notifications')); ?>">
<?php wp_nonce_field('bfbh_notification_clear','_bfbh_nonce'); ?>
<input type="hidden" name="bfbh_action" value="notification_clear">
<input type="hidden" name="snapshot" value="<?php echo esc_attr(self::snapshot($notifications)); ?>">
<p>Vil du fjerne alle varsler fra listen din? Innlegg, bestillinger og nye varsler beholdes.</p>
<button type="submit" name="confirm_clear" value="yes">Ja, slett alle</button>
<button type="button" data-cancel-clear hidden>Avbryt</button>
</form></details><?php endif; ?></div>
<?php if(!$notifications): ?><div class="card"><h2>Ingen varsler</h2><p>Du er ajour.</p></div><?php endif; ?><?php foreach($notifications as $n): ?><article class="card bfbh-notice"><h2><?php echo esc_html($n['title']); ?></h2><?php if(!$n['read']): ?><span class="pill">Ulest</span><?php endif; ?><p><?php echo esc_html($n['body']); ?></p><?php if(!empty($n['open_url'])): ?><a class="bfbh-action" href="<?php echo esc_url($n['open_url']); ?>">Åpne i modulen</a><?php endif; ?><div class="bfbh-notice-actions"><?php if(!$n['read']): ?><form method="post" action="<?php echo esc_url(self::view_url('notifications')); ?>"><?php wp_nonce_field('bfbh_notification_read','_bfbh_nonce'); ?><input type="hidden" name="notification_id" value="<?php echo esc_attr($n['id']); ?>"><button name="bfbh_action" value="notification_read">Marker som lest</button></form><?php endif; ?><form method="post" action="<?php echo esc_url(self::view_url('notifications')); ?>"><?php wp_nonce_field('bfbh_notification_dismiss','_bfbh_nonce'); ?><input type="hidden" name="notification_id" value="<?php echo esc_attr($n['id']); ?>"><button name="bfbh_action" value="notification_dismiss">Fjern varsel</button></form></div></article><?php endforeach; ?><p><a data-view="settings" href="<?php echo esc_url(self::view_url('settings').'#bfbh-push-card'); ?>">Varslingsinnstillinger</a></p><details class="hs-diagnostics"><summary>Teknisk status</summary><p class="muted" id="bfbh-route-check" hidden></p></details></section>
 <section id="settings" class="view" <?php if($view!=='settings')echo 'hidden'; ?>><a class="bfbh-back" href="<?php echo esc_url(self::view_url('account')); ?>">← Min side</a><h1>Innstillinger</h1><?php if($view==="settings")BFBH_Core_V1::security(); ?><div class="card"><a class="bfbh-action" href="<?php echo esc_url(admin_url('admin.php?page=bfbh-settings')); ?>">Administrer Hub &amp; Shape i WordPress</a></div><?php if($view==='settings'){BFBH_Modules::dashboard_settings();BFBH_Versions::panel();} ?><div class="card" id="bfbh-setup-settings"><h2>Oppstartsveiviser</h2><p>Se hva som gjenstår, eller prøv veiviseren på nytt. Konto, appinstallasjon og pushinnstillinger endres ikke.</p><button type="button" id="bfbh-setup-resume">Fortsett oppsettet</button> <button type="button" id="bfbh-setup-reset">Vis veiviseren på nytt</button><p class="muted" id="bfbh-setup-settings-status" role="status"></p></div><div class="card"><h2>Legg til på hjemskjermen</h2><p>Bruk Hub &amp; Shape som app på telefonen eller datamaskinen.</p><a data-view="install" href="<?php echo esc_url(self::view_url('install')); ?>" <?php if($view==='install')echo 'aria-current="page"'; ?>>Installer på telefonen / enheten</a></div><div class="card"><h2>Profil og konto</h2><p>Administrer dine personlige opplysninger og bedriftsprofil.</p><a class="bfbh-action" href="<?php echo esc_url(self::view_url('account')); ?>">Åpne Min side</a></div><div class="card" id="bfbh-push-card"><h2>Varsler</h2><div class="bfbh-push-row"><div><strong>Pushvarsler på denne enheten</strong><p class="muted">Valgfritt. Når du slår på varsler, brukes nettleserens varslingstjeneste. Nettstedets adresse, enhetens abonnementsadresse og teknisk nettverksinformasjon kan bli sendt til varslingstjenesten. Du kan slå av varsler når som helst.</p></div><button type="button" id="bfbh-push-switch" role="switch" aria-checked="false" aria-label="Pushvarsler på denne enheten" disabled><span aria-hidden="true"></span></button></div><p id="bfbh-push-status" role="status" aria-live="polite">Sjekker om denne enheten kan motta varsler …</p><div class="bfbh-notification-actions"><button type="button" id="bfbh-push-test" disabled>Send testvarsel</button><button type="button" id="bfbh-push-retry" disabled>Kontroller status</button></div><p class="muted">På iPhone og iPad må Hub &amp; Shape åpnes fra hjemskjermen. Varsler om installerte versjoner kontrolleres lokalt.</p></div><div class="card"><h2>Oppdateringer</h2><p>Oppdateringer administreres i WordPress. Appen viser installerte versjoner under Mine produkter.</p></div>
<div class="card"><h2>Om Hub &amp; Shape</h2><p>Versjon <?php echo esc_html(self::VERSION); ?></p><p>Shape your business. Your way.</p><p>Developed by Bjelland Foto</p></div></section><section id="account" class="view" <?php if($view!=='account')echo 'hidden'; ?>><h1>Min side</h1><?php if($view==='account')BFBH_Workspace::profile(); ?><div class="card"><h2><?php echo esc_html($u->display_name); ?></h2><p class="muted"><?php echo esc_html($o['name']); ?></p></div><div class="card bfbh-account-menu"><?php foreach(['personal'=>['Min profil','Personlige opplysninger'],'business'=>['Min bedrift','Bedriftsopplysninger'],'account-modules'=>['Mine moduler','Installerte moduler og tilganger'],'settings'=>['Innstillinger','Utseende, varsler og appoppsett'],'help'=>['Hjelp og kundeservice','Hjelp med arbeidsplassen']] as $key=>$entry): ?><a href="<?php echo esc_url(self::view_url($key)); ?>"><span><strong><?php echo esc_html($entry[0]); ?></strong><small><?php echo esc_html($entry[1]); ?></small></span><span aria-hidden="true">›</span></a><?php endforeach; ?></div><div class="card"><form class="logout" method="post" action="<?php echo esc_url($url); ?>"><?php wp_nonce_field('bfbh_logout','_bfbh_nonce'); ?><input type="hidden" name="bfbh_action" value="logout"><button type="submit">Logg ut</button></form></div></section><section id="personal" class="view" <?php if($view!=='personal')echo 'hidden'; ?>><a class="bfbh-back" href="<?php echo esc_url(self::view_url('account')); ?>">← Min side</a><div class="card" id="bfbh-personal-card"><h2>Min profil</h2><form method="post" action="<?php echo esc_url(self::view_url('personal')); ?>"><?php wp_nonce_field('bfbh_save_personal','_bfbh_nonce'); ?><input type="hidden" name="bfbh_action" value="save_personal"><input type="hidden" name="bfbh_setup_return" value="0"><label for="bfbh-first">Fornavn</label><input id="bfbh-first" name="bfbh_first" maxlength="100" autocomplete="given-name" value="<?php echo esc_attr($u->first_name); ?>"><label for="bfbh-last">Etternavn (valgfritt)</label><input id="bfbh-last" name="bfbh_last" maxlength="100" autocomplete="family-name" value="<?php echo esc_attr($u->last_name); ?>"><button type="submit">Lagre endringer</button><?php if($view==='personal'&&isset($_GET['bfbh_notice'])&&$_GET['bfbh_notice']==='personal_saved'): ?><p class="bfbh-profile-saved" role="status">Endringene er lagret.</p><?php endif; ?></form><p class="muted">E-post: <?php echo esc_html($u->user_email); ?>. E-post og passord administreres foreløpig via WordPress.</p></div></section><section id="business" class="view" <?php if($view!=='business')echo 'hidden'; ?>><a class="bfbh-back" href="<?php echo esc_url(self::view_url('account')); ?>">← Min side</a><div class="card" id="bfbh-business-card"><h2>Bedriftsprofil</h2><?php $missing=self::missing_profile($o);if($missing): ?><p class="bfbh-profile-warning" role="status">Bedriftsprofilen er ikke komplett. Mangler: <?php echo esc_html(implode(', ',$missing)); ?>. Du kan fylle ut dette senere.</p><?php endif; ?><form method="post" action="<?php echo esc_url(self::view_url('business')); ?>"><?php wp_nonce_field('bfbh_save_business','_bfbh_nonce'); ?><input type="hidden" name="bfbh_action" value="save_business"><input type="hidden" name="bfbh_setup_return" value="0"><label for="bfbh-business-name">Bedriftsnavn</label><input id="bfbh-business-name" name="bfbh_business_name" required maxlength="100" value="<?php echo esc_attr($o['name']); ?>"><details class="bfbh-business-details" <?php if($view==='business')echo 'open'; ?>><summary>Bedriftsopplysninger</summary><div class="bfbh-profile-fields"><?php foreach(self::profile_fields() as $key=>$label): $type=$key==='email'?'email':'text'; ?><label for="bfbh-business-<?php echo esc_attr($key); ?>"><?php echo esc_html($label); ?></label><input id="bfbh-business-<?php echo esc_attr($key); ?>" name="bfbh_business_<?php echo esc_attr($key); ?>" type="<?php echo esc_attr($type); ?>" maxlength="200" value="<?php echo esc_attr($o[$key]); ?>" <?php if($key==='website')echo 'inputmode="url"'; ?> <?php if($key==='email')echo 'autocomplete="email"'; ?>><?php endforeach; ?></div></details><label for="bfbh-business-accent">Profilfarge</label><input id="bfbh-business-accent" type="color" name="bfbh_business_accent" value="<?php echo esc_attr($o['accent']); ?>"><button type="submit">Lagre bedriftsprofil</button><?php if($view==='business'&&isset($_GET['bfbh_notice'])&&$_GET['bfbh_notice']==='business_saved'): ?><p class="bfbh-profile-saved" role="status">Endringene er lagret.</p><?php endif; ?></form></div></section><section id="account-modules" class="view" <?php if($view!=='account-modules')echo 'hidden'; ?>><a class="bfbh-back" href="<?php echo esc_url(self::view_url('account')); ?>">← Min side</a><div class="card"><h2>Mine moduler</h2><p>Moduler som er installert og tilgjengelige på denne nettsiden.</p><?php if($view==='account-modules'): $registered=false;foreach(BFBH_Modules::registry() as $id=>$module){if(!BFBH_Modules::access($id))continue;$registered=true;echo '<p><a href="'.esc_url(BFBH_Modules::url($id)).'">'.esc_html($module['name']??$id).'</a></p>';}if(!$registered)echo '<p class="muted">Ingen aktive moduler ennå.</p>';endif; ?><a class="bfbh-action" href="<?php echo esc_url(self::view_url('modules')); ?>">Se mine moduler</a></div></section><section id="help" class="view" <?php if($view!=='help')echo 'hidden'; ?>><a class="bfbh-back" href="<?php echo esc_url(self::view_url('account')); ?>">← Min side</a><h1>Hjelp</h1><div class="card"><h2>Kom i gang</h2><p>Bruk WordPress-kontoen din. Moduler som er installert og tilgjengelige for deg, vises i appen.</p><a data-view="install" href="<?php echo esc_url(self::view_url('install')); ?>" <?php if($view==='install')echo 'aria-current="page"'; ?>>Installasjonsveiledning</a><p class="muted">Kontakt administratoren for denne nettsiden dersom du trenger hjelp med tilgang eller oppsett. Ikke del passord eller sensitive opplysninger.</p></div></section></main><?php self::print_app_scripts(true); ?></body></html><?php  exit;
 }
}
if(!class_exists('BF_Business_Hub',false))class_alias(BFBH_Business_Hub::class,'BF_Business_Hub');
BFBH_Business_Hub::boot();register_activation_hook(__FILE__,['BFBH_Business_Hub','activate']);register_deactivation_hook(__FILE__,['BFBH_Business_Hub','deactivate']);
