<?php
if (!defined('ABSPATH')) exit;
/** Web Push: VAPID-authenticated messages; no customer information in payloads. */
final class BFBH_Web_Push {
 const KEY='bfbh_vapid_keys'; const META='bfbh_push_devices'; const CRON='bfbh_push_version_tick'; const SOON='bfbh_push_version_soon';
 public static function boot(){
  add_action('init',[__CLASS__,'schedule']);
  add_action(self::CRON,[__CLASS__,'tick']);
  add_action('wp_logout',[__CLASS__,'logout']);
  add_action(self::SOON,[__CLASS__,'tick']);
  add_action('upgrader_process_complete',static function($upgrader,$data){if(is_array($data)&&($data['type']??'')==='plugin')self::queue(30);},10,2);
 }
 private static function openssl_available(){
  return defined('OPENSSL_KEYTYPE_EC')&&defined('OPENSSL_ALGO_SHA256')&&function_exists('openssl_pkey_new')&&function_exists('openssl_pkey_export')&&function_exists('openssl_pkey_get_details')&&function_exists('openssl_sign');
 }
 private static function has_keys(){
  if(!self::openssl_available())return false;
  $keys=get_option(self::KEY);
  return is_array($keys)&&!empty($keys['private'])&&!empty($keys['public']);
 }
 public static function queue($delay=5){if(self::has_keys()&&!wp_next_scheduled(self::SOON))wp_schedule_single_event(time()+max(5,(int)$delay),self::SOON);}
 public static function schedule(){
  // Fresh installations do not schedule push work. Keys are created on explicit user opt-in.
  if(!self::has_keys())return;
  if(!wp_next_scheduled(self::CRON))wp_schedule_event(time()+60,'hourly',self::CRON);
  if(get_option('bfbh_push_scheduled_version')!==BFBH_Business_Hub::VERSION){
   if(wp_next_scheduled(self::SOON)||wp_schedule_single_event(time()+30,self::SOON))update_option('bfbh_push_scheduled_version',BFBH_Business_Hub::VERSION,false);
  }
 }
 public static function record($uid,$code,$kind){update_user_meta($uid,'bfbh_push_last_result',['time'=>time(),'code'=>(int)$code,'kind'=>$kind,'version'=>BFBH_Business_Hub::VERSION]);}
 public static function admin_panel(){ $uid=get_current_user_id();$last=get_user_meta($uid,'bfbh_push_last_result',true);echo '<h2>Pushvarsler – diagnostikk</h2><p>Registrerte enheter: '.esc_html(count(self::devices($uid))).'</p>';if(is_array($last))echo '<p>Siste forsøk: '.esc_html(wp_date('d.m.Y H:i:s',(int)$last['time'])).' · '.esc_html($last['kind']).' · HTTP '.esc_html($last['code']?:'nettverks-/signeringsfeil').' · '.esc_html($last['version']).'</p><p>HTTP 2xx betyr at pushleverandøren tok imot meldingen, ikke bekreftet visning på telefonen.</p>';echo '<form method="post" action="'.esc_url(admin_url('admin-post.php')).'">';wp_nonce_field('bfbh_admin_push_test');echo '<input type="hidden" name="action" value="bfbh_admin_push_test"><button class="button">Send testvarsel til mine registrerte enheter</button></form>';}
 public static function admin_test(){if(!BFBH_Business_Hub::allowed())wp_die('Ingen tilgang.',403);check_admin_referer('bfbh_admin_push_test');$uid=get_current_user_id();if(!get_transient('bfbh_push_test_'.$uid)){set_transient('bfbh_push_test_'.$uid,1,20);$sessions=(array)get_user_meta($uid,'session_tokens',true);foreach(self::devices($uid) as $v){$session=$v['session']??'';if(($v['expires']??0)>time()&&($sessions[$session]['expiration']??0)>time())self::record($uid,self::send($v['endpoint']),'Admin-test');}}wp_safe_redirect(admin_url('admin.php?page=bfbh-settings'));exit;}
 
 public static function stop(){wp_clear_scheduled_hook(self::CRON);wp_clear_scheduled_hook(self::SOON);}
 public static function b64($s){return rtrim(strtr(base64_encode($s),'+/','-_'),'=');}
 public static function keys(){
  if(!self::openssl_available())return false;
  $keys=get_option(self::KEY);if(is_array($keys)&&!empty($keys['private'])&&!empty($keys['public']))return $keys;
  $key=openssl_pkey_new(['private_key_type'=>OPENSSL_KEYTYPE_EC,'curve_name'=>'prime256v1']);if(!$key||!openssl_pkey_export($key,$pem))return false;
  $d=openssl_pkey_get_details($key);if(empty($d['ec']['x'])||empty($d['ec']['y']))return false;
  $keys=['private'=>$pem,'public'=>self::b64("\x04".str_pad($d['ec']['x'],32,"\0",STR_PAD_LEFT).str_pad($d['ec']['y'],32,"\0",STR_PAD_LEFT))];
  if(!add_option(self::KEY,$keys,'',false))return get_option(self::KEY);return $keys;
 }
 public static function endpoint($url){
  if(!is_string($url)||strlen($url)>2048||preg_match('/[\x00-\x20\x7f]/',$url))return false;
  // Reject rather than silently rewrite opaque subscription tokens.
  $clean=esc_url_raw($url,['https']);
  if($clean!==$url||!wp_http_validate_url($clean))return false;
  $p=wp_parse_url($clean);if(!$p||($p['scheme']??'')!=='https'||empty($p['host'])||empty($p['path'])||isset($p['user'])||isset($p['pass'])||isset($p['fragment'])||(isset($p['port'])&&$p['port']!==443))return false;
  $h=strtolower($p['host']);if(!in_array($h,['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'],true)&&!preg_match('/^[a-z0-9-]+\.push\.apple\.com$/D',$h)&&!preg_match('/^[a-z0-9-]+\.notify\.windows\.com$/D',$h))return false;
  return $clean;
 }
 public static function raw_signature($der){
  // P-256 signatures use short-form DER lengths.
  if(strlen($der)<8||ord($der[0])!==48||ord($der[1])!==strlen($der)-2||ord($der[2])!==2)return false;
  $n=ord($der[3]);$i=4+$n;if($i+2>strlen($der)||ord($der[$i])!==2)return false;$m=ord($der[$i+1]);if($i+2+$m!==strlen($der))return false;
  $r=ltrim(substr($der,4,$n),"\0");$s=ltrim(substr($der,$i+2,$m),"\0");if(strlen($r)>32||strlen($s)>32)return false;
  return str_pad($r,32,"\0",STR_PAD_LEFT).str_pad($s,32,"\0",STR_PAD_LEFT);
 }
 // Only currently signed-in, opted-in devices with a complete Web Push subscription.
 public static function live_devices($uid){
  $sessions=(array)get_user_meta($uid,'session_tokens',true);
  $now=time();
  return array_filter(self::devices($uid),static function($v)use($sessions,$now){
   $hash=$v['session']??'';
   return is_string($hash)&&($v['expires']??0)>$now&&($sessions[$hash]['expiration']??0)>$now;
  });
 }
 public static function module_devices($uid){
  if(!user_can($uid,'manage_options')||!self::has_keys()||!function_exists('openssl_pkey_derive')||
     !function_exists('openssl_encrypt')||!function_exists('hash_hkdf'))return [];
  $valid=[];
  foreach(self::live_devices($uid) as $id=>$v){
   if(self::subscription_keys($v['keys']??[])&&!empty($v['endpoint']))$valid[$id]=$v;
  }
  return $valid;
 }
 private static function decode_key($key,$length){
  if(!is_string($key)||strlen($key)>96)return false;
  $bin=base64_decode(strtr($key,'-_','+/'),true);
  return is_string($bin)&&strlen($bin)===$length?$bin:false;
 }
 private static function subscription_keys($keys){
  $pub=self::decode_key($keys['p256dh']??'',65);
  $auth=self::decode_key($keys['auth']??'',16);
  return $pub&&$pub[0]==="\x04"&&$auth?['p256dh'=>self::b64($pub),'auth'=>self::b64($auth)]:[];
 }
 // RFC 8291, one aes128gcm record. Use a fresh P-256 key and salt for each device.
 public static function seal($keys,$json){
  if(!is_string($json)||strlen($json)>3000||!function_exists('openssl_pkey_derive'))return false;
  $ua=self::decode_key($keys['p256dh']??'',65);
  $auth=self::decode_key($keys['auth']??'',16);
  if(!$ua||!$auth||$ua[0]!=="\x04")return false;
  $der=hex2bin('3059301306072a8648ce3d020106082a8648ce3d030107034200').$ua;
  $peer=openssl_pkey_get_public("-----BEGIN PUBLIC KEY-----\n".chunk_split(base64_encode($der),64,"\n")."-----END PUBLIC KEY-----\n");
  if(!$peer)return false;
  $private=openssl_pkey_new(['private_key_type'=>OPENSSL_KEYTYPE_EC,'curve_name'=>'prime256v1']);
  if(!$private)return false;
  $parts=openssl_pkey_get_details($private);
  if(empty($parts['ec']['x'])||empty($parts['ec']['y']))return false;
  $as="\x04".str_pad($parts['ec']['x'],32,"\0",STR_PAD_LEFT).str_pad($parts['ec']['y'],32,"\0",STR_PAD_LEFT);
  $secret=openssl_pkey_derive($peer,$private,32);
  if(!$secret||strlen($secret)!==32)return false;
  $salt=random_bytes(16);
  $ikm=hash_hkdf('sha256',$secret,32,"WebPush: info\0".$ua.$as,$auth);
  $cek=hash_hkdf('sha256',$ikm,16,"Content-Encoding: aes128gcm\0",$salt);
  $nonce=hash_hkdf('sha256',$ikm,12,"Content-Encoding: nonce\0",$salt);
  $ct=openssl_encrypt($json."\x02",'aes-128-gcm',$cek,OPENSSL_RAW_DATA,$nonce,$tag);
  return $ct===false?false:$salt.pack('N',4096).chr(65).$as.$ct.$tag;
 }
 // Declarative Web Push supplies the operating system with a same-site destination.
 // Preserve top-level fields for service workers installed before this release.
 public static function message($ref,$title,$body,$link=''){
  $url=in_array($ref,['test','bfbh-versions'],true)
   ? BFBH_Business_Hub::view_url('notifications')
   : add_query_arg('bfbh_notice_ref',$ref,BFBH_Business_Hub::url());
  if(is_string($link)&&$link!==''&&!in_array($ref,['test','bfbh-versions'],true)){
   $base=wp_parse_url(BFBH_Business_Hub::url());
   $dest=wp_parse_url($link);
   $valid=$base && $dest && !isset($dest['user']) && !isset($dest['pass']) && !isset($dest['fragment']);
   foreach(['scheme','host','port','path'] as $key)if(($base[$key]??null)!==($dest[$key]??null))$valid=false;
   parse_str($dest['query']??'',$args);
   if($valid && in_array($ref,$args,true) && !array_intersect(['bfbh_resource','bfbh_view','bfbh_open','bfbh_action'],array_keys($args))){
    $url=add_query_arg('bfbh_notice_ref',$ref,$link);
   }
  }
  return ['web_push'=>8030,'notification'=>['title'=>$title,'body'=>$body,'lang'=>'nb',
   'navigate'=>$url,'tag'=>$ref,'data'=>['ref'=>$ref,'link'=>$url]],
   'ref'=>$ref,'title'=>$title,'body'=>$body];
 }
 public static function module_send($uid,$device,$ref,$title,$body,$link=''){
  $v=self::module_devices($uid)[$device]??null;
  if(!$v||!preg_match('/^[a-z0-9_-]{1,90}$/D',$ref))return 0;
  try{
   $data=self::seal($v['keys'],wp_json_encode(self::message($ref,$title,$body,$link)));
   $code=$data?self::send($v['endpoint'],$data):0;
  }catch(Throwable $e){$code=0;}
  self::record($uid,$code,'Modulvarsel');
  if(in_array($code,[404,410],true)){
   $old=self::devices($uid);$new=$old;unset($new[$device]);update_user_meta($uid,self::META,$new,$old);
  }
  return $code;
 }
 public static function send($endpoint,$payload=null){
  if(!self::has_keys()||!self::endpoint($endpoint)||!($k=self::keys()))return 0;
  $p=wp_parse_url($endpoint);$aud='https://'.strtolower($p['host']);
  $jwt=self::b64(wp_json_encode(['typ'=>'JWT','alg'=>'ES256'])).'.'.self::b64(wp_json_encode(['aud'=>$aud,'exp'=>time()+3600,'sub'=>home_url('/')]));
  if(!openssl_sign($jwt,$der,$k['private'],OPENSSL_ALGO_SHA256)||!($sig=self::raw_signature($der)))return 0;
  $headers=['Authorization'=>'vapid t='.$jwt.'.'.self::b64($sig).', k='.$k['public'],'TTL'=>$payload===null?'300':'1800','Urgency'=>$payload===null?'normal':'high','Content-Length'=>(string)strlen((string)$payload)];
  if($payload!==null){
   $headers['Content-Encoding']='aes128gcm';
   $headers['Content-Type']='application/octet-stream';
  }
  $r=wp_safe_remote_post($endpoint,['timeout'=>8,'redirection'=>0,'headers'=>$headers,'body'=>$payload??'','data_format'=>'body']);
  return is_wp_error($r)?0:(int)wp_remote_retrieve_response_code($r);
 }
 public static function devices($uid){return (array)get_user_meta($uid,self::META,true);}
 public static function session(){return hash('sha256',wp_get_session_token());}
 public static function logout($uid){$d=self::devices($uid);foreach($d as $id=>$v)if(($v['session']??'')===self::session())unset($d[$id]);update_user_meta($uid,self::META,$d);}
 public static function api(){
  if(!BFBH_Business_Hub::allowed()||!is_ssl()||(isset($_SERVER['REQUEST_METHOD'])&&is_string($_SERVER['REQUEST_METHOD'])?sanitize_key(wp_unslash($_SERVER['REQUEST_METHOD'])):'')!=='post'||!wp_verify_nonce(isset($_SERVER['HTTP_X_BFBH_NONCE'])&&is_string($_SERVER['HTTP_X_BFBH_NONCE'])?sanitize_text_field(wp_unslash($_SERVER['HTTP_X_BFBH_NONCE'])):'','bfbh_push'))wp_send_json_error(['message'=>'Ingen tilgang. Oppdater appen og prøv igjen.'],403);
  $raw=file_get_contents('php://input',false,null,0,8192);$p=json_decode($raw,true);if(!is_array($p))wp_send_json_error(['message'=>'Ugyldig forespørsel.'],400);
  $uid=get_current_user_id();$d=self::devices($uid);$op=isset($p['action'])&&is_string($p['action'])?sanitize_key($p['action']):'';
  if($op==='key'){ $k=self::keys();if(!$k)wp_send_json_error(['message'=>'Serveren mangler støtte for OpenSSL P-256.'],503);wp_send_json_success(['key'=>$k['public']]); }
  $ep=self::endpoint($p['endpoint']??null);if(!$ep)wp_send_json_error(['message'=>'Denne varslingstjenesten støttes ikke. Prøv en annen nettleser.'],400);$id=hash('sha256',$ep);
  if($op==='disable'){if(isset($d[$id])){unset($d[$id]);update_user_meta($uid,self::META,$d);}wp_send_json_success();}
  $keys=self::subscription_keys($p['keys']??[]);
  if($op==='status'){
   $active=isset($d[$id])&&($d[$id]['session']??'')===self::session();
   if($active){
    $session=WP_Session_Tokens::get_instance($uid)->get(wp_get_session_token());
    $expires=(int)($session['expiration']??0);
    $active=$expires>time() && !empty($keys);
    if($active && (($d[$id]['keys']??[])!==$keys || ($d[$id]['expires']??0)!==$expires)){
     $before=$d;$d[$id]['keys']=$keys;$d[$id]['expires']=$expires;
     $active=update_user_meta($uid,self::META,$d,$before) || isset(self::module_devices($uid)[$id]);
    }
   }
   wp_send_json_success(['active'=>$active && isset(self::module_devices($uid)[$id])]);
  }
  if($op==='subscribe'){
   if(!$keys||!function_exists('openssl_pkey_derive')||!function_exists('openssl_encrypt')||!function_exists('hash_hkdf')||!self::has_keys())
    wp_send_json_error(['message'=>'Modulvarsler er ikke klare. Kontroller serverstøtten og registrer enheten på nytt.'],400);
   $session=WP_Session_Tokens::get_instance($uid)->get(wp_get_session_token());if(empty($session['expiration']))wp_send_json_error(['message'=>'Logg inn på nytt for å aktivere varsler.'],403);
   $previous=$d;
   $d=self::live_devices($uid);
   $saved=$previous[$id]??[];
   if(count($d)>=10&&!isset($d[$id]))wp_send_json_error(['message'=>'Maks 10 enheter. Fjern en gammel tilkobling først.'],409);
   unset($d[$id]);
   $d[$id]=['endpoint'=>$ep,'keys'=>$keys,'session'=>self::session(),'expires'=>(int)$session['expiration'],'version'=>$saved['version']??BFBH_Business_Hub::VERSION,'update_events'=>$saved['update_events']??array_column(BFBH_Versions::events(),'id')];
   update_user_meta($uid,self::META,$d,$previous);
   if((self::module_devices($uid)[$id]??null)!==$d[$id])wp_send_json_error(['message'=>'Kunne ikke bekrefte enheten. Logg inn på nytt og prøv igjen.'],409);
   self::schedule();wp_send_json_success();
  }
  if($op==='test'&&isset($d[$id])&&($d[$id]['session']??'')===self::session()){
   if(get_transient('bfbh_push_test_'.$uid))wp_send_json_error(['message'=>'Vent litt før neste test.'],429);set_transient('bfbh_push_test_'.$uid,1,20);
   $encrypted=isset(self::module_devices($uid)[$id]);
   $code=$encrypted?self::module_send($uid,$id,'test','Hub & Shape','Testvarsel. Denne enheten kan motta påminnelser.'):self::send($ep);self::record($uid,$code,'Test');if(in_array($code,[404,410],true)){unset($d[$id]);update_user_meta($uid,self::META,$d);}
   if($code>=200&&$code<300)wp_send_json_success(['message'=>$encrypted?'Kryptert testvarsel er mottatt av varslingstjenesten. Kontroller enheten.':'Kun vanlig testvarsel ble sendt. Modulvarsler krever oppdatert enhetsregistrering og OpenSSL. Kontroller status.']);
   wp_send_json_error(['message'=>'Push kunne ikke sendes ('.($code?:'nettverksfeil').'). Kontroller server og varslingstillatelse.'],502);
  }
  wp_send_json_error(['message'=>'Aktiver pushvarsler først.'],400);
 }
 public static function tick(){
  if(!self::has_keys())return true;
  $lock='bfbh_push_dispatch_lock';$now=time();if(!add_option($lock,$now,'',false)){if((int)get_option($lock)>$now-300)return false;delete_option($lock);if(!add_option($lock,$now,'',false))return false;}try{
  // Only administrators, with a still-valid WordPress session. Never send personal data.
  $original=get_current_user_id();
  try{
  // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- Bounded ID-only query for users with push subscriptions; avoids scanning every account.
  foreach(get_users(['meta_key'=>self::META,'fields'=>'ID','number'=>100]) as $uid){
   $d=self::devices($uid);$old=$d;$sessions=(array)get_user_meta($uid,'session_tokens',true);$eligible=user_can($uid,'manage_options');
   $event_ids=[];$prefs=BFBH_Versions::preferences($uid);
   if($eligible&&$prefs['push']){wp_set_current_user($uid);$event_ids=array_column(BFBH_Versions::events(),'id');}
   foreach($d as $id=>$v){$s=$v['session']??'';if(!$eligible||($v['expires']??0)<time()||empty($sessions[$s])||($sessions[$s]['expiration']??0)<time()){unset($d[$id]);continue;}
    $seen=(array)($v['update_events']??[]);$new=array_diff($event_ids,$seen);
    if(!$new)continue;
    $code=isset(self::module_devices($uid)[$id])
      ? self::module_send($uid,$id,'bfbh-versions','Hub & Shape','En ny versjon er installert. Se Mine produkter i appen.')
      : self::send($v['endpoint']);
    self::record($uid,$code,'Oppdateringsvarsel');
    if($code>=200&&$code<300){$d[$id]['version']=BFBH_Business_Hub::VERSION;$d[$id]['update_events']=array_values(array_slice(array_unique(array_merge($seen,$event_ids)),-200));}
    elseif(in_array($code,[404,410],true))unset($d[$id]);
   }if($d!==$old)update_user_meta($uid,self::META,$d,$old);
  }}finally{wp_set_current_user($original);}

 return true;}finally{delete_option($lock);}
 }
}
