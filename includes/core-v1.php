<?php
defined('ABSPATH')||exit;

/** Public module API. Keep v1 callable as modules evolve. See MODULES.md. */
final class BFBH_Core_V1 {
 const PREF='bfbh_module_push_v1_';
 static function allowed($module){
  return is_string($module)&&$module!==''&&sanitize_key($module)===$module&&BFBH_Modules::access($module);
 }
 static function reference($module,$uid,$event){
  if(!is_string($module)||!preg_match('/^[a-z0-9_-]{1,64}$/D',$module)||!is_string($event)||$event===''||strlen($event)>200||$uid<1)return '';
  return 'hs1_'.hash_hmac('sha256',serialize([get_current_blog_id(),$module,(int)$uid,$event]),wp_salt('auth'));
 }
 static function channels(){
  $list=[];
  foreach(BFBH_Modules::registry() as $key=>$module){
   if(is_callable($module['notices_v1']??null)&&is_callable($module['push_allowed_v1']??null)&&self::allowed($key))$list[$key]=$module['name']??$key;
  }
  return $list;
 }
 static function pref(){return self::PREF.get_current_blog_id();}
 static function panel(){
  $items=self::channels();
  if(!$items)return;
  $prefs=(array)get_user_meta(get_current_user_id(),self::pref(),true);
  echo '<div class="card"><h2>Pushvarsler fra moduler</h2><p>Velg hvilke moduler som kan varsle deg på den sist registrerte enheten. Valget gjelder nye modulvarsler i Hub.</p><form method="post" action="'.esc_url(BFBH_Business_Hub::view_url('settings')).'">';
  wp_nonce_field('bfbh_push_choices','_bfbh_nonce');
  echo '<input type="hidden" name="bfbh_action" value="push_choices">';
  foreach($items as $id=>$name)echo '<label class="check"><input type="checkbox" name="hs_channels[]" value="'.esc_attr($id).'" '.checked(!empty($prefs[$id]),true,false).'> '.esc_html($name).'</label>';
  echo '<button type="submit">Lagre modulvarsler</button></form></div>';
 }
 static function save(){
  check_admin_referer('bfbh_push_choices','_bfbh_nonce');
  $selected=isset($_POST['hs_channels'])&&is_array($_POST['hs_channels'])?array_map('sanitize_key',wp_unslash($_POST['hs_channels'])):[];
  $prefs=[];
  foreach(self::channels() as $id=>$name)if(in_array($id,$selected,true))$prefs[$id]=1;
  update_user_meta(get_current_user_id(),self::pref(),$prefs);
  wp_safe_redirect(add_query_arg('hs_saved','1',BFBH_Business_Hub::view_url('settings')).'#hs-security');exit;
 }
 static function inbox($items,$uid){
  if(!$uid||get_current_user_id()!==$uid||!BFBH_Access::allowed())return $items;
  $seen=array_fill_keys(array_column($items,'id'),true);
  foreach(BFBH_Modules::registry() as $key=>$module){
   if(!is_callable($module['notices_v1']??null)||!self::allowed($key))continue;
   $rows=call_user_func($module['notices_v1'],$uid);
   if(!is_array($rows))continue;
   foreach($rows as $row){
    if(!is_array($row)||!is_string($row['title']??null)||trim($row['title'])==='')continue;
    $ref=self::reference($key,$uid,$row['event']??null);
    $tab=$row['tab']??'overview';
    if(!$ref||isset($seen[$ref])||!is_string($tab)||!preg_match('/^[a-z0-9_-]{1,48}$/D',$tab))continue;
    $seen[$ref]=true;
    $items[]=['id'=>$ref,'title'=>sanitize_text_field($row['title']),'body'=>sanitize_text_field($row['body']??''),
     'open_url'=>add_query_arg('bfbh_event',$ref,BFBH_Modules::url($key,$tab))];
   }
  }
  return $items;
 }
 /** One generic lock-screen message per event. Module owns timing and retries. */
 static function push($module,$uid,$event){
  $uid=absint($uid);
  $ref=self::reference($module,$uid,$event);
  if(!$ref||!user_can($uid,'manage_options'))return 'denied';
  $entry=BFBH_Modules::get($module);
  $prefs=(array)get_user_meta($uid,self::pref(),true);
  if(empty($prefs[$module])||!is_callable($entry['notices_v1']??null)||!is_callable($entry['push_allowed_v1']??null)
   ||true!==call_user_func($entry['push_allowed_v1'],$uid,$event))return 'denied';
  $state=(array)get_user_meta($uid,'bfbh_notification_state',true);
  if(isset($state[$ref]))return 'handled';
  $devices=BFBH_Web_Push::module_devices($uid);
  if(!$devices)return 'offline';
  $lock='bfbh_sending_'.$ref;
  if(!add_option($lock,time(),'','no')){
   if((int)get_option($lock)>time()-300)return 'busy';
   delete_option($lock);
   if(!add_option($lock,time(),'','no'))return 'busy';
  }
  try{
   $sent='bfbh_sent_'.$ref;
   if(get_transient($sent))return 'handled';
   $result=BFBH_Web_Push::module_send($uid,array_key_last($devices),$ref,'Hub & Shape','Du har et nytt varsel. Åpne Hub for å se mer.');
   if($result<200||$result>=300)return 'retry';
   set_transient($sent,1,DAY_IN_SECONDS);
   return 'accepted';
  }finally{delete_option($lock);}
 }
 static function session_id(){
  return hash_hmac('sha256',wp_get_session_token(),wp_salt('logged_in'));
 }
 static function security(){
  $s=BFBH_Device::session();
  $labels=['key'=>'Passnøkkel','totp'=>'Kodeapp','backup'=>'Reservekode'];
  echo '<div class="card" id="hs-security"><h2>Innlogging og varsler</h2>';
  if(BFBH_Access::query('hs_saved')==='1')echo '<p role="status">Valgene for modulvarsler er lagret.</p>';
  echo '<p>Bekreftet med '.esc_html(strtolower($labels[BFBH_Access::method()]??'tofaktor')).'. Innloggingen varer senest til '.esc_html(wp_date('d.m.Y H:i',(int)($s['expiration']??0))).'.</p>';
  if(BFBH_Device::idle())echo '<p>Automatisk lås etter '.(int)(BFBH_Device::idle()/60).' minutter uten aktivitet.</p>';
  echo '<p>Pushvarsler krever en aktiv innlogging. Åpne Hub og kontroller varsler etter ny innlogging.</p><a class="bfbh-action" href="#bfbh-push-card">Sjekk varsler på denne enheten</a>';
  if(BFBH_Private::ready())echo '<p><a href="'.esc_url(admin_url('admin.php?page=bfbh-privacy')).'">Personvern og sikkerhet</a></p>';
  echo '</div>';
  self::panel();
 }
}
add_filter('bfbh_module_notices',['BFBH_Core_V1','inbox'],90,2);
