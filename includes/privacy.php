<?php
defined('ABSPATH') || exit;
final class BFBH_Private {
 const MANUAL='9223372036854775807';
 const TYPE='bfbh_private';
 static function init(){
  register_post_type(self::TYPE,['public'=>false,'show_ui'=>false,'show_in_rest'=>false,'can_export'=>false,'supports'=>['author'],'capabilities'=>['create_posts'=>'do_not_allow','edit_post'=>'do_not_allow','read_post'=>'do_not_allow','delete_post'=>'do_not_allow']]);
  if(is_admin()&&current_user_can('manage_options')&&!get_option('bfbh_112_deadlines')){
   $legacy=get_posts(['post_type'=>self::TYPE,'post_status'=>'private','fields'=>'ids','numberposts'=>100,'meta_key'=>'_until','meta_value'=>'0','meta_compare'=>'=']);
   foreach($legacy as $id){
    if(get_post_meta($id,'_until',true)==='0')update_post_meta($id,'_until',self::MANUAL,'0');
   }
   if(!$legacy)add_option('bfbh_112_deadlines',1,'',false);
  }
  if(is_admin()&&current_user_can('manage_options')&&!wp_next_scheduled('bfbh_private_cleanup'))wp_schedule_event(time()+3600,'hourly','bfbh_private_cleanup');
 }
 static function audit($event){
  $log=get_option('bfbh_privacy_events',[]);
  array_unshift($log,[time(),get_current_user_id(),$event]);
  update_option('bfbh_privacy_events',array_slice($log,0,100),false);
 }
 static function cleanup(){
  foreach(get_posts(['post_type'=>self::TYPE,'post_status'=>'private','fields'=>'ids','numberposts'=>50,'meta_key'=>'_until','meta_value'=>[1,time()],'meta_compare'=>'BETWEEN','meta_type'=>'NUMERIC']) as $id){
   $stamp=get_post_meta($id,'_until',true);
   if(preg_match('/^[0-9]+$/D',(string)$stamp)&&(int)$stamp>0&&(int)$stamp<=time())wp_delete_post($id,true);
  }
  $log=get_option('bfbh_privacy_events',[]);
  if($log)update_option('bfbh_privacy_events',array_values(array_filter($log,static function($r){return $r[0]>time()-30*DAY_IN_SECONDS;})),false);
 }
 static function mine($id){
  $p=$id?get_post($id):null;
  return $p&&$p->post_type===self::TYPE&&$p->post_status==='private'&&(int)$p->post_author===get_current_user_id()&&BFBH_Access::allowed();
 }
 static function ready(){
  return is_ssl()&&function_exists('sodium_crypto_secretbox')&&function_exists('sodium_crypto_secretbox_open')&&BFBH_Access::allowed();
 }
 static function valid($id){
  if(!self::ready()||!self::mine($id))return false;
  $until=get_post_meta($id,'_until',true);
  return $until==='0'||(int)$until>time();
 }
 static function key($id){
  return hash_hmac('sha256','bfbh-private-v1|'.get_current_blog_id().'|'.get_current_user_id().'|'.$id,wp_salt('secure_auth'),true);
 }
 static function files(){
  $out=[];
  if(self::ready())foreach(get_posts(['post_type'=>self::TYPE,'post_status'=>'private','author'=>get_current_user_id(),'numberposts'=>100,'fields'=>'ids']) as $id)
   if(self::valid($id))$out[$id]='Privat bilde #'.$id.' · '.get_the_title($id);
  return $out;
 }
 static function url($id){
  return add_query_arg(['action'=>'bfbh_picture','id'=>$id,'_wpnonce'=>wp_create_nonce('bfbh_pic_'.$id)],admin_url('admin-post.php'));
 }
 static function picture(){
  nocache_headers();
  $id=absint($_GET['id']??0);
  if(!self::valid($id))wp_die('Bildet er utilgjengelig.','',['response'=>403]);
  check_admin_referer('bfbh_pic_'.$id);
  $raw=base64_decode(get_post_meta($id,'_box',true),true);
  if(!$raw||strlen($raw)<=40)wp_die('Ugyldig bilde.');
  $bytes=sodium_crypto_secretbox_open(substr($raw,24),substr($raw,0,24),self::key($id));
  if(false===$bytes)wp_die('Kan ikke åpne bildet. Sjekk nøklene.');
  header('Cache-Control: private, no-store, max-age=0');
  header('X-Content-Type-Options: nosniff');
  header('Cross-Origin-Resource-Policy: same-origin');
  header('Content-Type: image/jpeg');
  header('Content-Disposition: inline; filename="privat.jpg"');
  $info=getimagesizefromstring($bytes);
  if(!$info||$info[2]!==IMAGETYPE_JPEG)wp_die('Ugyldig bilde.');
  // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Authenticated binary JPEG response, re-encoded on upload. HTML escaping corrupts binary data.
  echo $bytes;exit;
 }
 static function period($v){
  $key=(string)$v;
  return in_array($key,['0','3','6','12','24','36'],true)?(int)$key:0;
 }
 static function deadline($months){
  if(!$months)return self::MANUAL;
  $now=current_datetime();
  $month=$now->modify('first day of +'.$months.' months');
  return $month->modify('+'.(min((int)$now->format('j'),(int)$month->format('t'))-1).' days')->getTimestamp();
 }
 static function choices($selected){
  echo '<select name="months">';
  foreach([0,3,6,12,24,36] as $n)echo '<option value="'.(int)$n.'" '.selected($n,$selected,false).'>'.esc_html($n?'Slett automatisk etter '.$n.' måneder':'Ikke slett automatisk (krever egen rutine)').'</option>';
  echo '</select>';
 }
 static function save(){
  if(!self::ready()||sanitize_text_field(wp_unslash($_SERVER['REQUEST_METHOD']??''))!=='POST')wp_die('Krever administrator, HTTPS og Sodium.');
  check_admin_referer('bfbh_private');
  $op=sanitize_key(wp_unslash($_POST['op']??''));
  $uid=get_current_user_id();
  $pref='bfbh_archive_'.get_current_blog_id();
  $default=self::period(get_user_meta($uid,$pref,true));
  if($op==='idle'){BFBH_Device::save_idle();}
  elseif($op==='manual_all'){
   if(empty($_POST['checked']))wp_die('Bekreft at du har vurdert lagringsbehovet.');
   update_user_meta($uid,$pref,0);
   foreach(self::files() as $id=>$title){
    if(self::valid($id)){
     update_post_meta($id,'_until',self::MANUAL);
     update_post_meta($id,'_reviewed',time());
    }
   }
   self::audit('Automatisk sletting slått av for egne aktive bilder');
  }elseif($op==='policy'||$op==='extend'){
   $months=self::period(sanitize_key(wp_unslash($_POST['months']??'')));
   if($months&&empty($_POST['auto_ok']))wp_die('Bekreft automatisk sletting først.');
   if($op==='policy')update_user_meta($uid,$pref,$months);
   else{
    $pic=absint($_POST['picture']??0);
    if(!self::valid($pic))wp_die('Bildet er ikke tilgjengelig.');
    update_post_meta($pic,'_until',self::deadline($months));
    update_post_meta($pic,'_reviewed',time());
   }
   self::audit('Lagringsvalg oppdatert');
  }elseif($op==='upload'){
   // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- PHP temporary upload path must remain exact for is_uploaded_file() below.
   $tmp=$_FILES['photo']['tmp_name']??'';
   if(!current_user_can('upload_files')||!is_string($tmp)||!is_uploaded_file($tmp)||filesize($tmp)>5242880||!function_exists('imagecreatefromjpeg')||!function_exists('imagejpeg')||count(self::files())>=50)wp_die('Velg en JPEG på maks 5 MB. Krever GD og plass i arkivet (50 bilder).');
   $info=wp_getimagesize($tmp);
   if(!$info||$info[2]!==IMAGETYPE_JPEG||$info[0]*$info[1]>12000000)wp_die('Bruk JPEG opptil 12 megapiksler.');
   $im=imagecreatefromjpeg($tmp);
   if(!$im)wp_die('Kan ikke lese JPEG.');
   ob_start();$ok=imagejpeg($im,null,92);$bytes=ob_get_clean();
   if(!$ok||!$bytes||strlen($bytes)>2097152)wp_die('Eksporter en mindre JPEG. Ferdig bilde kan være maks 2 MB.');
   $until=self::deadline($default);
   $id=wp_insert_post(['post_title'=>sanitize_text_field(wp_unslash($_POST['label']??''))?:'Bilde','post_author'=>$uid,'post_type'=>self::TYPE,'post_status'=>'private']);
   if(!$id)wp_die('Lagring feilet.');
   $iv=random_bytes(24);
   $box=base64_encode($iv.sodium_crypto_secretbox($bytes,$iv,self::key($id)));
   if(!add_post_meta($id,'_until',$until,true)||!add_post_meta($id,'_box',$box,true)||get_post_meta($id,'_box',true)!==$box){wp_delete_post($id,true);wp_die('Lagring feilet.');}
   update_post_meta($id,'_archive_size',strlen($box));
   self::audit('Privat bilde lagt til');
  }elseif($op==='delete'){
   BFBH_Device::recheck();
   $id=absint($_POST['picture']??0);
   if(!self::mine($id)||!wp_delete_post($id,true))wp_die('Kunne ikke slette.');
   self::audit('Privat bilde slettet');
  }elseif($op==='sessions'){
   wp_destroy_other_sessions();
   if(class_exists('BFBH_Web_Push'))delete_user_meta($uid,BFBH_Web_Push::META);
   self::audit('Andre økter avsluttet og push fjernet');
  }else wp_die('Ukjent valg.');
  wp_safe_redirect(admin_url('admin.php?page=bfbh-privacy&saved=1'));exit;
 }
 static function form($op){
  echo '<form method="post" enctype="multipart/form-data" action="'.esc_url(admin_url('admin-post.php')).'">';
  wp_nonce_field('bfbh_private');
  echo '<input type="hidden" name="action" value="bfbh_private"><input type="hidden" name="op" value="'.esc_attr($op).'">';
 }
 static function page(){
  if(!BFBH_Access::allowed())return;
  echo '<div class="wrap"><h1>Personvern og sikkerhet</h1>';
  if(BFBH_Access::query('saved')==='1')echo '<p>Handlingen er utført.</p>';
  BFBH_Device::settings();
  if(!self::ready()){echo '<p>Privat arkiv er sperret. Krever HTTPS og PHP Sodium.</p></div>';return;}
  echo '<h2>Mitt private bildearkiv</h2><p>Bare din innloggede administratorkonto kan åpne bildene her. Bruk en ferdig rotert JPEG. Sjekk forhåndsvisningen. Metadata fjernes ved ny lagring. Ta vare på originalen separat.</p><p>Velg bildet i Flow → Flere kanaler. Utløpte bilder sperres, og slettes ved neste opprydding via WP-Cron. Sikkerhetskopier og delte kopier kan finnes lenger.</p>';
  $files=self::files();$used=[];$total=0;
  if(class_exists('BFPL_Social'))foreach(BFPL_Social::items() as $post){
   $data=get_post_meta($post->ID,BFPL_Social::META,true);
   if(!empty($data['vault']))$used[$data['vault']]=true;
  }
  foreach($files as $id=>$title){$bytes=(int)get_post_meta($id,'_archive_size',true);if(!$bytes){$bytes=strlen(get_post_meta($id,'_box',true));update_post_meta($id,'_archive_size',$bytes);}$total+=$bytes;}
  $default=self::period(get_user_meta(get_current_user_id(),'bfbh_archive_'.get_current_blog_id(),true));
  echo '<h2>Lagring og historikk</h2><p>'.count($files).' av 50 bilder · '.esc_html(size_format($total,1)).' krypterte data. Innlegg og statistikk lagres separat. Fjern også tekst som ikke lenger skal beholdes.</p>';
  if(class_exists('BFPL_Retention')){
   $rule=BFPL_Retention::mode();
   echo '<p><strong>Flow · '.esc_html($rule==='24'?'Toårsregelen er aktiv':'Automatisk sletting av innlegg er av').'</strong> · <a href="'.esc_url(BFPL_Flow::url().'#history').'">Lagring og historikk</a></p><p>Valget nedenfor gjelder arkivets egen frist. Flow kan fortsatt slette et privat bilde når siste tilknyttede innlegg slettes etter to år. Den tidligste fristen gjelder.</p>';
  }
  self::form('policy');echo '<label>Nye bilder i mitt arkiv ';self::choices($default);
  echo '</label> <label><input type="checkbox" name="auto_ok" value="1"> Jeg bekrefter automatisk sletting hvis en frist er valgt.</label> <button class="button">Lagre standard</button></form><p>Endrer ikke tidligere bilder. Sjekk alltid rettigheter før gjenbruk.</p>';
  $active=0;
  foreach($files as $id=>$title)if(!in_array(get_post_meta($id,'_until',true),['0',self::MANUAL],true))$active++;
  echo '<p><strong>'.esc_html($default?'Nye bilder slettes etter '.$default.' måneder.':'Automatisk sletting er av for nye bilder.').'</strong> Vurder lagringsbehovet minst hvert halvår.</p>';
  if($active){
   self::form('manual_all');
   echo '<p><strong>'.(int)$active.' eksisterende bilder har slettefrist.</strong> <label><input name="checked" type="checkbox" required value="1"> Jeg har vurdert behovet for å beholde alle mine aktive bilder.</label> <button class="button">Fjern arkivets egne frister for mine nye og eksisterende bilder</button></p></form>';
  }
  self::form('upload');
  echo '<p><input type="file" name="photo" required accept="image/jpeg"> <label>Kort navn uten personopplysninger <input name="label" maxlength="40"></label>  <button class="button button-primary">Lagre privat</button></p></form>';
  foreach($files as $id=>$title){
   $raw_until=get_post_meta($id,'_until',true);
   $until=$raw_until===self::MANUAL?0:(int)$raw_until;
   $label=$until?'Utgår '.wp_date('d.m.Y H:i',$until):'Ikke slett automatisk (krever egen rutine)';
   if(!$until&&time()-((int)get_post_meta($id,'_reviewed',true)?:get_post_time('U',true,$id))>=180*DAY_IN_SECONDS)$label.=' · Vurder lagring nå';
   if(class_exists('BFPL_Social'))$label.=isset($used[$id])?' · Koblet til Flow':' · Ingen funnet kobling i Flow';
   echo '<hr>';self::form('extend');
   echo '<input type="hidden" name="picture" value="'.absint($id).'">Ny frist fra i dag ';self::choices($default);
   echo ' <label><input type="checkbox" name="auto_ok" value="1"> Bekreft eventuell automatisk sletting</label> <button class="button">Endre frist for bilde #'.absint($id).'</button></form>';
   self::form('delete');
   echo '<p><a target="_blank" rel="noreferrer" href="'.esc_url(self::url($id)).'">'.esc_html($title).'</a> · '.esc_html($label).' <label><input required type="checkbox"> Bekreft permanent sletting</label> <button class="button" name="picture" value="'.absint($id).'">Slett</button></p></form>';
  }
  echo '<h2>Mine enheter og WordPress-økter</h2>';
  foreach(wp_get_all_sessions() as $session)echo '<p>Innlogget '.esc_html(wp_date('d.m.Y H:i',$session['login']??0)).' · utløper '.esc_html(wp_date('d.m.Y H:i',$session['expiration'])).'</p>';
  self::form('sessions');
  echo '<label><input type="checkbox" required> Avslutt andre WordPress-økter for min bruker og fjern alle mine Hub-pushkoblinger, også her</label> <button class="button">Bekreft</button></form><h2>Arkiv og økter · siste 100 handlinger i opptil 30 dager</h2>';
  foreach(get_option('bfbh_privacy_events',[]) as $r)echo '<p>'.esc_html(wp_date('d.m.Y H:i',$r[0]).' · Bruker #'.$r[1].' · '.$r[2]).'</p>';
  echo '</div>';
 }
}
add_action('init',['BFBH_Private','init']);
add_action('bfbh_private_cleanup',['BFBH_Private','cleanup']);
add_action('admin_post_bfbh_private',['BFBH_Private','save']);
add_action('admin_post_bfbh_picture',['BFBH_Private','picture']);
add_action('admin_menu',static function(){add_submenu_page('bfbh','Personvern og sikkerhet','Personvern og sikkerhet','manage_options','bfbh-privacy',['BFBH_Private','page']);},100);
