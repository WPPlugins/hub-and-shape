<?php
defined('ABSPATH')||exit;
require_once __DIR__.'/pair.php';
final class BFBH_Access {
 static function kind($key){
  if(!is_string($key))return '';
  if($key==='Two_Factor_Totp')return 'totp';
  if($key==='Two_Factor_Backup_Codes')return 'backup';
  return preg_match('/web[_-]?authn|passkey/i',$key)?'key':'';
 }
 static function methods($user){
  if(!is_callable(['Two_Factor_Core','get_enabled_providers_for_user']))return [];
  $enabled=Two_Factor_Core::get_enabled_providers_for_user($user);
  $methods=[];
  foreach(is_array($enabled)?$enabled:[] as $key){
   $kind=self::kind($key);
   if($kind)$methods[$key]=$kind;
  }
  return $methods;
 }
 static function method(){
  if(!is_ssl()||!is_user_logged_in()||!isset($_COOKIE[LOGGED_IN_COOKIE])||!is_string($_COOKIE[LOGGED_IN_COOKIE]))return '';
  $token=wp_get_session_token();
  if(!$token)return '';
  $session=WP_Session_Tokens::get_instance(get_current_user_id())->get($token);
  if(!is_array($session)||BFBH_Device::expired($session))return '';
  $key=$session['two-factor-provider']??'';
  if(!is_string($key)||!self::kind($key)||($session['expiration']??0)<=time())return '';
  return self::methods(wp_get_current_user())[$key]??'';
 }
 static function verified(){return self::method()!=='';}
 static function remember(){
  BFBH_Device::alert();
  if(headers_sent()||!is_ssl()||!current_user_can('manage_options'))return;
  $method=self::method();
  if(!in_array($method,['key','totp'],true)||(sanitize_key(wp_unslash($_COOKIE['bfbh_choice']??'')))===$method)return;
  setcookie('bfbh_choice',$method,['expires'=>time()+30*DAY_IN_SECONDS,'path'=>COOKIEPATH?:'/','secure'=>true,'httponly'=>true,'samesite'=>'Lax']);
 }
 // Only prefer an already available provider during a Hub login. Two Factor performs the challenge.
 static function prefer($default,$uid){
  if(!is_ssl()||($GLOBALS['pagenow']??'')!=='wp-login.php'||!is_callable(['Two_Factor_Core','get_available_providers_for_user']))return $default;
  $redirect=BFBH_Device::target();
  if(!is_string($redirect)||!$redirect)return $default;

  $parts=wp_parse_url($redirect);
  if(!$parts||($parts['scheme']??'')!=='https')return $default;
  parse_str($parts['query']??'',$q);
  $want=$q['hs_method']??'';
  if(!in_array($want,['key','totp','backup'],true))return $default;
  $match=false;
  foreach([self::screen(),BFBH_Business_Hub::url()] as $base){
   $dest=wp_parse_url($base);
   if(($dest['host']??'')!==($parts['host']??'')||($dest['path']??'')!==($parts['path']??'')||($dest['port']??443)!==($parts['port']??443))continue;
   parse_str($dest['query']??'',$required);
   foreach($required as $k=>$v)if(($q[$k]??null)!==$v)continue 2;
   $match=true;break;
  }
  if(!$match)return $default;
  $available=Two_Factor_Core::get_available_providers_for_user($uid);
  if(!is_array($available))return $default;
  foreach(self::methods($uid) as $key=>$kind)if($kind===$want&&isset($available[$key]))return $key;
  return $default;
 }
 static function choices($back,$signed,$admin){
  $labels=['key'=>'Fortsett med passnøkkel','wp'=>'Logg inn med WordPress','totp'=>'Logg inn med kodeapp','backup'=>'Bruk reservekode'];
  $enabled=$admin?array_values(self::methods(wp_get_current_user())):[];
  $last=sanitize_key(wp_unslash($_COOKIE['bfbh_choice']??''));
  $first=($last==='totp'&&(!$admin||in_array('totp',$enabled,true)))?'totp':'key';
  if($admin&&!in_array('key',$enabled,true)&&in_array('totp',$enabled,true))$first='totp';
  if(!defined('TFA_WEBAUTHN_VERSION')&&!in_array('key',$enabled,true))$first='totp';
  $link=static function($method)use($back,$signed,$admin,$enabled){
   $to=add_query_arg('hs_setup',$method,$back);
   if($admin&&$method!=='wp'&&!in_array($method,$enabled,true))return $to;
   if($method!=='wp')$to=add_query_arg('hs_method',$method,$to);
   return wp_login_url($to,$signed);
  };
  if($signed&&!$admin)echo '<p>Velg en WordPress-konto med administratortilgang.</p>';
  elseif($first==='totp')echo '<p>Bruk WordPress-passordet og en ny kode for <strong>'.esc_html(wp_parse_url(home_url(),PHP_URL_HOST)).'</strong>.</p>';
  else echo '<p>Start med WordPress-passordet og bekreft med metoden du velger.</p>';
  foreach(($first==='totp'?[$first]:[$first,'wp']) as $id){
   $class=$id==='wp'?'hs-alt hs-wp':'hs-go';
   echo '<a class="'.esc_attr($class).'" data-choice="'.esc_attr($id).'" href="'.esc_url($link($id)).'">'.esc_html($labels[$id]).'</a>';
  }

  echo '<label class="hs-keep" hidden><input type="checkbox" id="hs-remember"> Husk meg i 7 dager</label>';
  echo '<details class="hs-other"><summary>Andre innloggingsvalg <span aria-hidden="true">+</span></summary>';
  if($first==='totp')echo '<a class="hs-alt hs-wp" data-choice="wp" href="'.esc_url($link('wp')).'">Logg inn med WordPress</a>';
  foreach(['key','totp','backup'] as $id)if($id!==$first)echo '<a class="hs-alt" data-choice="'.esc_attr($id).'" href="'.esc_url($link($id)).'">'.esc_html($labels[$id]).'</a>';
  if($admin&&in_array('totp',$enabled,true))echo '<a class="hs-alt" href="'.esc_url(admin_url('profile.php?hs_pair=1')).'">Kodeapp og reservekoder</a>';
  echo '<a class="hs-alt" href="'.esc_url(wp_lostpassword_url($back)).'">Glemt passord?</a><p>WordPress bruker e-post eller brukernavn. Du må fortsatt bekrefte innloggingen med en ekstra faktor.</p></details>';
 }
 static function marker(){
  $state=[BFBH_Business_Hub::VERSION,is_user_logged_in(),self::allowed()];
  if(current_user_can('manage_options')){
   $state[]=is_callable(['Two_Factor_Core','get_enabled_providers_for_user']);
   $state[]=self::methods(wp_get_current_user());
   $state[]=get_option('active_plugins',[]);
   $state[]=get_site_option('active_sitewide_plugins',[]);
  }
  return hash_hmac('sha256',wp_json_encode($state),wp_salt('nonce'));
 }
 static function allowed(){
  return current_user_can('manage_options')&&self::verified();
 }
 static function screen(){
  return admin_url('admin.php?page=bfbh-access');
 }
 static function app(){
  nocache_headers();
  header('Content-Type: text/html; charset=UTF-8');
  header('Referrer-Policy: no-referrer');
  header('X-Robots-Tag: noindex, nofollow');
  send_frame_options_header();
  $css=plugins_url('assets/sign.css',dirname(__DIR__).'/hub-and-shape.php');
  echo '<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#f4f3ef"><meta name="apple-mobile-web-app-capable" content="yes"><title>Hub &amp; Shape</title>';
  wp_enqueue_style('bfbh-sign',$css,[],BFBH_Business_Hub::VERSION);
  wp_print_styles(['bfbh-sign']);
  echo '</head><body class="hs-entry"><main>';
  self::setup(true);
  echo '</main></body></html>';exit;
 }
 static function step($method){
  require_once ABSPATH.'wp-admin/includes/plugin.php';
  $enabled=array_values(self::methods(wp_get_current_user()));
  if(($method==='wp'&&$enabled)||in_array($method,$enabled,true))return [];
  $needs=['two-factor'=>'Two Factor'];
  if($method==='key')$needs['two-factor-provider-webauthn']='WebAuthn Provider for Two Factor';
  $plugins=get_plugins();
  foreach($needs as $slug=>$name){
   if($slug==='two-factor'&&is_callable(['Two_Factor_Core','get_enabled_providers_for_user']))continue;
   $file='';
   foreach($plugins as $path=>$data){
    if(dirname($path)===$slug||($data['TextDomain']??'')===$slug){$file=$path;break;}
   }
   if($file&&is_plugin_active($file)){
    if($slug==='two-factor')return ['Kontroller Two Factor','Two Factor er aktiv, men svarer ikke. Be administrator sjekke versjonen.','',''];
    continue;
   }
   $reason=$method==='wp'?'WordPress er innlogget. Hub krever i tillegg tofaktor. ':'';
   if(!$file&&current_user_can('install_plugins'))return ['Første gangs oppsett',$reason.'Installer og aktiver '.$name.' fra WordPress.org. Deretter velger du metode i profilen din.','Vis '.$name,add_query_arg(['tab'=>'plugin-information','plugin'=>$slug],admin_url('plugin-install.php')),$slug,''];
   if($file&&current_user_can('activate_plugin',$file))return ['Sikker innlogging',$name.' er installert. Aktiver utvidelsen for å fortsette.','Finn '.$name,add_query_arg('s',rawurlencode($name),admin_url('plugins.php')),$slug,$file];
   return ['Oppsett gjenstår','Be administrator aktivere '.$name.'.','',''];
  }
  $help=['key'=>'Registrer en passnøkkel i profilen, aktiver WebAuthn og lagre.','backup'=>'Du trenger en reservekode som ble opprettet tidligere. Velg en annen metode hvis du ikke har en.','totp'=>'Aktiver autentiseringsapp i profilen og lagre.','wp'=>'Du er inne i WordPress. Aktiver en autentiseringsapp eller WebAuthn i profilen for å åpne Hub.'];
  if($method==='wp'||$method==='totp')return ['Din konto','På iPhone velger du Passord og søker etter '.wp_parse_url(home_url(),PHP_URL_HOST).'. Velg WordPress-kontoen din.','Sett opp kodeapp',admin_url('profile.php?hs_pair=1').'#two-factor-options'];
  return ['Sikker innlogging',$help[$method],'Åpne profilen min',admin_url('profile.php')];
 }
 static function setup($app=false){
  $signed=is_user_logged_in();
  $admin=current_user_can('manage_options');
  $ok=self::allowed();
  $flow=!$app&&self::query('return_flow')==='1'&&class_exists('BFPL_Planning');
  $target=$flow?admin_url('admin.php?page=bfsp-planning'):BFBH_Business_Hub::url();
  $args=[];
  foreach(['bfbh_open','bfbh_notice_ref','bfpl_share','bfpl_item','view','bfbh_view','bfbh_module','bfbh_tab','bfbh_section','bfbh_event'] as $key)if(self::query($key)!=='')$args[$key]=self::query($key);
  $back=$app?add_query_arg($args,BFBH_Business_Hub::url()):($flow?add_query_arg('return_flow','1',self::screen()):self::screen());
  $choice=sanitize_key(self::query('hs_setup'));
  $step=(!$ok&&$admin&&is_ssl()&&in_array($choice,['key','wp','totp','backup'],true))?self::step($choice):[];
  if(!$ok&&$admin&&is_ssl()&&!$choice&&!self::methods(wp_get_current_user()))$step=['Første gangs oppsett','Koble til en kodeapp for å åpne Hub. På iPhone kan du bruke Passord.','Sett opp kodeapp',add_query_arg('hs_setup','totp',$back)];
  $label=$flow?'Åpne Flow':'Åpne Hub & Shape';
  ?>
  <div class="wrap hs-sign" data-marker="<?php echo esc_attr(self::marker()); ?>" data-probe="<?php echo esc_url(add_query_arg('bfbh_resource','entry-state',BFBH_Business_Hub::url())); ?>">
   <header><img alt="" width="44" height="44" src="<?php echo esc_url(BFBH_Business_Hub::logo_url()); ?>"><strong>Hub &amp; Shape</strong></header>
   <div class="hs-panel">
    <div class="hs-symbol" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"><path d="M4 10V7Q4 4 7 4H10M22 4H25Q28 4 28 7V10M28 22V25Q28 28 25 28H22M10 28H7Q4 28 4 25V22M11 12V14M21 12V14M16 12V17L14 18M11 21Q16 25 21 21"/></svg></div>
    <?php if($step): ?><span class="hs-progress"><?php echo esc_html($step[0]); ?></span><?php endif; ?>
    <h1><?php echo $step?'Gjør innloggingen klar':($ok?'Du er logget inn':($flow?'Åpne Flow':'Velkommen tilbake')); ?></h1>
    <?php if($ok): ?>
     <p>Du kan åpne modulene dine uten å logge inn på nytt i denne økten.</p>
     <a class="hs-go" href="<?php echo esc_url($target); ?>"><?php echo esc_html($label); ?> <span aria-hidden="true">→</span></a>
    <?php elseif(!is_ssl()): ?>
     <p>Åpne WordPress via HTTPS før du logger inn.</p>
    <?php elseif($step): ?>
     <p><?php echo esc_html($step[1]); ?></p>
     <?php if($step[3]): ?><a class="hs-go" href="<?php echo esc_url($step[3]); ?>"><?php echo esc_html($step[2]); ?></a><?php endif; ?>
     <?php if($choice): ?><a class="hs-check" href="<?php echo esc_url(add_query_arg('hs_setup',$choice,$back)); ?>">Sjekk oppsettet på nytt</a><?php endif; ?>
     <?php if($choice): ?><a class="hs-alt" href="<?php echo esc_url($back); ?>">Velg en annen metode</a><?php else: ?><a class="hs-alt" href="<?php echo esc_url(add_query_arg("hs_setup","key",$back)); ?>">Sett opp passnøkkel</a><?php endif; ?>
    <?php else: ?>
     <?php self::choices($back,$signed,$admin); ?>
    <?php endif; ?>
    <?php if(!$ok): ?>
    <details>
     <summary><span aria-hidden="true">?</span> Hva er en passnøkkel?</summary>
     <p>En passnøkkel er en digital nøkkel. På iPhone kan du bruke Face ID eller Touch ID for å låse den opp. På andre enheter kan du få spørsmål om fingeravtrykk eller PIN-kode.</p>
     <p>Velg WebAuthn når du bruker passnøkkel. En autentiseringsapp gir deg i stedet en kode. Reservekoder er til engangsbruk.</p>
    <?php if(current_user_can('activate_plugins')): ?>
    <details class="hs-admin"><summary>Oppsett for administrator</summary>
    <ol>
     <li>Aktiver Two Factor i WordPress. For passnøkler trenger du også WebAuthn Provider for Two Factor.</li>
     <li>Åpne <a href="<?php echo esc_url(admin_url('profile.php')); ?>">profilen din</a> og velg autentiseringsapp eller WebAuthn. Lagre reservekodene trygt.</li>
     <li>Test innloggingen i et privat vindu mens du beholder dette vinduet åpent.</li>
    </ol>
    </details>
    <?php endif; ?>
    </details>
    <?php endif; ?>
   </div>
   <small class="hs-version">Hub &amp; Shape <?php echo esc_html(BFBH_Business_Hub::VERSION); ?></small>
  </div>
  <?php
  if($app){
   wp_enqueue_script('bfbh-entry',plugins_url('assets/entry.js',dirname(__DIR__).'/hub-and-shape.php'),[],BFBH_Business_Hub::VERSION,false);
   wp_print_scripts(['bfbh-entry']);
  }
 }
 static function query($key){
  // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only navigation and display, never an authorization check.
  return isset($_GET[$key])&&is_string($_GET[$key])?sanitize_text_field(wp_unslash($_GET[$key])):'';
 }
 static function guard(){
  global $submenu;
  $page=sanitize_key(self::query('page'));
  // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only dispatch guard. Action handlers check their own nonces.
  $action=isset($_REQUEST['action'])&&is_string($_REQUEST['action'])?sanitize_key(wp_unslash($_REQUEST['action'])):'';
  $read=sanitize_text_field(wp_unslash($_SERVER['REQUEST_METHOD']??''))==='GET'&&!wp_doing_ajax()&&in_array($GLOBALS['pagenow']??'',['admin.php','tools.php'],true)&&$action==='';
  if($read&&$page==='bfbh-access'&&($GLOBALS['pagenow']??'')==='tools.php'){
   wp_safe_redirect(self::screen());exit;
  }
  $module=$page!=='bfbh-access'&&$page!==''&&in_array($page,array_column($submenu['bfbh']??[],2),true);
  if($module||($page!=='bfbh-access'&&preg_match('/^(bfbh|bfpl|bfsp)(-|_|$)/',$page))||preg_match('/^(bfbh|bfpl|bfsp)_/',$action)){
   if(!self::allowed()){
    if(wp_doing_ajax())wp_send_json_error('Bekreft innloggingen med to faktorer.',403);
    if($read&&current_user_can('manage_options')){
     wp_safe_redirect(in_array($page,['bfsp-planning','bfsp-sessions'],true)?add_query_arg('return_flow','1',self::screen()):self::screen());exit;
    }
    wp_die('Modulen er låst. <a href="'.esc_url(self::screen()).'">Logg inn i Hub &amp; Shape</a>','',['response'=>403]);
   }
  }
 }
}
add_action('admin_init',['BFBH_Access','guard'],-100000);
add_action('admin_menu',static function(){
 $hook=add_submenu_page('bfbh','Sikker innlogging',BFBH_Access::allowed()?'Innlogging':'Logg inn','manage_options','bfbh-access',['BFBH_Access','setup']);
 if($hook)add_action('admin_enqueue_scripts',static function($screen)use($hook){
  if($screen===$hook)wp_enqueue_script('bfbh-entry',plugins_url('assets/entry.js',dirname(__DIR__).'/hub-and-shape.php'),[],BFBH_Business_Hub::VERSION,true);
  if($screen===$hook)wp_enqueue_style('bfbh-sign',plugins_url('assets/sign.css',dirname(__DIR__).'/hub-and-shape.php'),[],BFBH_Business_Hub::VERSION);
 });
},15);
// Old Tools bookmarks must be redirected before WordPress resolves the admin screen.
add_action('wp_loaded',static function(){
 if(is_admin()&&($GLOBALS['pagenow']??'')==='tools.php'&&sanitize_text_field(wp_unslash($_SERVER['REQUEST_METHOD']??''))==='GET'&&BFBH_Access::query('page')==='bfbh-access'&&current_user_can('manage_options')){
  wp_safe_redirect(BFBH_Access::screen());exit;
 }
});

// Hide navigation after WordPress has resolved the requested screen. Access checks run separately.
add_action('admin_head',static function(){
 global $submenu;
 if(!current_user_can('manage_options')||BFBH_Access::allowed())return;
 foreach(($submenu['bfbh']??[]) as $k=>$row){
  if(($row[2]??'')!=='bfbh-access')unset($submenu['bfbh'][$k]);
 }
},PHP_INT_MAX);

add_filter('two_factor_primary_provider_for_user',['BFBH_Access','prefer'],20,2);
add_action('admin_init',static function(){
 if(BFBH_Access::query('page')==='bfbh-access')BFBH_Access::remember();
});
add_action('template_redirect',static function(){
 if(get_query_var('bfbh_app')&&BFBH_Access::query('bfbh_resource')==='')BFBH_Access::remember();
},-10005);
