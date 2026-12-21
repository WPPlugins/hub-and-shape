<?php
defined('ABSPATH')||exit;
final class BFBH_Device {
 static function target(){
  if(!is_ssl()||($GLOBALS['pagenow']??'')!=='wp-login.php')return '';
  // phpcs:ignore WordPress.Security.NonceVerification.Missing -- WordPress owns login verification. Read only the local return destination.
  $raw=isset($_POST['redirect_to'])&&is_string($_POST['redirect_to'])?sanitize_url(wp_unslash($_POST['redirect_to'])):sanitize_url(BFBH_Access::query('redirect_to'));
  if(!is_string($raw)||!$raw)return '';
  $url=$raw;$p=wp_parse_url($url);
  if(!$p||($p['scheme']??'')!=='https'||isset($p['user'])||isset($p['pass']))return '';
  parse_str($p['query']??'',$q);
  foreach([BFBH_Access::screen(),BFBH_Business_Hub::url()] as $base){
   $b=wp_parse_url($base);
   foreach(['host','port','path'] as $key)if(($b[$key]??'')!==($p[$key]??''))continue 2;
   parse_str($b['query']??'',$required);
   foreach($required as $key=>$value)if(($q[$key]??null)!==$value)continue 2;
   return $url;
  }
  return '';
 }
 static function duration($input){
  return in_array($input,['1','7','14'],true)?(int)$input:7;
 }
 static function posted(){
  $url=self::target();
  // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Detect the core login form without reading credentials.
  if(!$url||!isset($_POST['log'],$_POST['pwd'])||sanitize_text_field(wp_unslash($_SERVER['REQUEST_METHOD']??''))!=='POST')return;
  // Carry the requested lifetime through WordPress Two Factor's second form.
  $url=remove_query_arg('hs_days',$url);
  // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Carry only an allowlisted duration through the core login form.
  if(!empty($_POST['rememberme']))$url=add_query_arg('hs_days',self::duration(sanitize_key(wp_unslash($_POST['hs_days']??''))),$url);
  $_POST['redirect_to']=$_REQUEST['redirect_to']=wp_slash($url);
 }
 static function expiry($seconds,$uid,$remember){
  if(!$remember||!$uid||sanitize_text_field(wp_unslash($_SERVER['REQUEST_METHOD']??''))!=='POST')return $seconds;
  $url=self::target();
  if(!$url)return $seconds;
  parse_str((string)wp_parse_url($url,PHP_URL_QUERY),$q);
  return min($seconds,self::duration($q['hs_days']??'')*DAY_IN_SECONDS);
 }
 static function form(){
  if(!self::target())return;
  // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Redisplay an allowlisted login preference only.
  $limit=self::duration(sanitize_key(wp_unslash($_POST['hs_days']??'')));
  echo '<div id="hs-device"><label for="hs-days">Hvor lenge vil du være innlogget?</label><select id="hs-days" name="hs_days">';
  foreach([1=>'24 timer',7=>'7 dager',14=>'14 dager'] as $d=>$name)echo '<option value="'.(int)$d.'" '.selected($limit,$d,false).'>'.esc_html($name).'</option>';
  echo '</select><small>Gjelder Hub og WordPress i denne nettleseren. Bruk bare på din egen enhet.</small></div>';
 }
 static function styles(){
  if(!self::target())return;
  $base=plugin_dir_url(dirname(__DIR__).'/hub-and-shape.php').'assets/';
  wp_enqueue_style('bfbh-login',$base.'device.css',[],BFBH_Business_Hub::VERSION);
  wp_enqueue_script('bfbh-login',$base.'device.js',[],BFBH_Business_Hub::VERSION,true);
 }
 static function session(){
  if(!is_user_logged_in()||!is_ssl())return [];
  $token=wp_get_session_token();
  return $token?(array)WP_Session_Tokens::get_instance(get_current_user_id())->get($token):[];
 }
 static function recheck(){
  $s=self::session();$start=(int)($s['login']??0);
  if($start>0&&$start<=time()&&time()-$start<=600&&BFBH_Access::allowed())return;
  nocache_headers();
  wp_die('Bekreft innloggingen før du fortsetter. Gå deretter tilbake til handlingen og prøv igjen. <a href="'.esc_url(wp_login_url(BFBH_Access::screen(),true)).'">Logg inn på nytt</a>','Bekreft innlogging',['response'=>403]);
 }
 static function idle_key(){return 'bfbh_idle_'.get_current_blog_id();}
 static function idle(){
  $v=(int)get_user_meta(get_current_user_id(),self::idle_key(),true);
  return in_array($v,[15,30,60],true)?$v*60:0;
 }
 static function activity_key(){return 'bfbh_seen_'.hash('sha256',wp_get_session_token());}
 static function last($session){
  $last=(int)get_transient(self::activity_key());
  return max($last,(int)($session['login']??0));
 }
 static function expired($session){
  $limit=self::idle();
  return $limit&&time()>=self::last($session)+$limit;
 }
 static function touch(){
  if(!self::idle()||!BFBH_Access::allowed())return;
  set_transient(self::activity_key(),time(),self::idle()+60);
 }
 static function heartbeat(){
  check_ajax_referer('bfbh_touch','nonce');
  if(!BFBH_Access::allowed())wp_send_json_error(null,403);
  self::touch();wp_send_json_success();
 }
 static function monitor(){
  if(!BFBH_Access::allowed()||!self::idle())return;
  self::touch();
  $url=plugins_url('assets/idle.js',dirname(__DIR__).'/hub-and-shape.php');
  wp_enqueue_script('bfbh-idle',$url,[],BFBH_Business_Hub::VERSION,false);
  wp_localize_script('bfbh-idle','bfbhIdle',['endpoint'=>admin_url('admin-ajax.php'),'home'=>BFBH_Business_Hub::url(),'nonce'=>wp_create_nonce('bfbh_touch'),'seconds'=>self::idle()]);
  wp_print_scripts(['bfbh-idle']);
 }
 static function admin_monitor(){
  $page=sanitize_key(BFBH_Access::query('page'));
  if(preg_match('/^(bfbh|bfpl|bfsp)(-|_|$)/',$page))self::monitor();
 }
 static function alert(){
  if(!BFBH_Access::allowed()||!get_user_meta(get_current_user_id(),self::idle_key().'_mail',true))return;
  $s=self::session();
  if(empty($s['login'])||$s['login']<time()-600)return;
  $name=self::activity_key().'_mail';
  if(get_transient($name))return;
  set_transient($name,1,900);
  wp_mail(wp_get_current_user()->user_email,'Ny innlogging i Hub & Shape på '.wp_parse_url(home_url(),PHP_URL_HOST),'En ny innlogging ble bekreftet '.wp_date('d.m.Y H:i',$s['login']).'. Hvis dette ikke var deg, gå til nettstedet ditt, avslutt andre økter og endre passordet.');
 }
 static function settings(){
  $s=self::session();
  echo '<h2>Innlogging og automatisk lås</h2><p>Økten i denne nettleseren utløper senest '.esc_html(wp_date('d.m.Y H:i',(int)($s['expiration']??0))).'. Velg «Husk meg» på innloggingssiden for å endre varighet ved neste innlogging.</p>';
  BFBH_Private::form('idle');
  echo '<label>Lås Hub og Flow etter <select name="minutes">';
  foreach([0=>'Ingen ekstra tidslås',15=>'15 minutter',30=>'30 minutter',60=>'1 time'] as $m=>$t)echo '<option value="'.(int)$m.'" '.selected(self::idle(),60*$m,false).'>'.esc_html($t).'</option>';
  echo '</select> uten aktivitet</label> <p><label><input name="mail" type="checkbox" value="1" '.checked(get_user_meta(get_current_user_id(),self::idle_key().'_mail',true),'1',false).'> Send meg e-post ved ny bekreftet innlogging i Hub</label></p><button class="button">Lagre innstillinger</button></form><p>Gjelder din bruker på alle enheter. Du må bekrefte med passord og tofaktor igjen. Lagre arbeidet før du legger fra deg enheten.</p>';
 }
 static function save_idle(){
  check_admin_referer('bfbh_private');
  $minutes=absint($_POST['minutes']??0);
  if(!in_array($minutes,[0,15,30,60],true))wp_die('Ugyldig valg.');
  update_user_meta(get_current_user_id(),self::idle_key(),$minutes);
  update_user_meta(get_current_user_id(),self::idle_key().'_mail',isset($_POST['mail'])?'1':'0');
  set_transient(self::activity_key().'_mail',1,900);
  if($minutes)set_transient(self::activity_key(),time(),$minutes*60+60);
  BFBH_Private::audit('Automatisk lås endret');
 }
}
add_action('login_init',['BFBH_Device','posted'],1);
add_filter('auth_cookie_expiration',['BFBH_Device','expiry'],100,3);
add_action('login_form',['BFBH_Device','form']);
add_action('login_enqueue_scripts',['BFBH_Device','styles']);
add_action('wp_ajax_bfbh_touch',['BFBH_Device','heartbeat']);
add_action('admin_head',['BFBH_Device','admin_monitor']);
add_action('admin_post_bfsp_export',['BFBH_Device','recheck'],-100);
add_filter('login_headerurl',static function($url){return BFBH_Device::target()?BFBH_Business_Hub::url():$url;});
add_filter('login_headertext',static function($title){return BFBH_Device::target()?'Hub & Shape':$title;});
