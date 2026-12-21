<?php
if(!defined('ABSPATH'))exit;
/** Version 1 local module contract. Module plugins own rendering and actions. */
final class BFBH_Modules {
 static function registry(){ $r=apply_filters('bfbh_modules_v1',[]);return is_array($r)?$r:[]; }
 static function get($id){$r=self::registry();$m=$r[$id]??null;return is_array($m)&&is_callable($m['access']??null)&&is_callable($m['render']??null)?$m:null;}
 static function access($id){$m=self::get($id);return BFBH_Business_Hub::allowed()&&$m&&call_user_func($m['access']);}
 static function url($id,$tab='overview'){return add_query_arg(['bfbh_module'=>$id,'bfbh_tab'=>$tab],BFBH_Business_Hub::view_url('module'));}
 static function available(){foreach(self::registry() as $id=>$m)if(self::access($id))return true;return false;}
 static function cards(){BFBH_Module_Cards::render();}
 /** Local, read-only navigation contract. Installed extensions own their content and permissions. */
 static function sections(){
  if(!BFBH_Business_Hub::allowed())return [];
  $registered=apply_filters('bfbh_module_sections_v1',[]);$out=[];
  if(!is_array($registered))return $out;
  foreach($registered as $id=>$section){
   if(!is_string($id)||$id==='mine'||sanitize_key($id)!==$id||!is_array($section)||!is_string($section['label']??null)||trim($section['label'])===''||!is_callable($section['access']??null)||!is_callable($section['render']??null))continue;
   if(call_user_func($section['access']))$out[$id]=$section;
  }
  return $out;
 }
 static function overview(){
  if(!BFBH_Business_Hub::allowed())return;
  $sections=self::sections();
  // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only navigation, restricted to registered accessible sections.
  $selected=isset($_GET['bfbh_section'])&&is_string($_GET['bfbh_section'])?sanitize_key(wp_unslash($_GET['bfbh_section'])):'mine';
  if(!isset($sections[$selected]))$selected='mine';
  echo '<h1>'.($sections?'Moduler':'Mine moduler').'</h1>';
  if($sections){
   echo '<nav class="bfbh-local-sections" aria-label="Modulvisninger">';
   foreach(array_merge(['mine'=>['label'=>'Mine moduler']],$sections) as $id=>$section){
    $url=add_query_arg('bfbh_section',$id,BFBH_Business_Hub::view_url('modules'));
    echo '<a href="'.esc_url($url).'"'.($selected===$id?' aria-current="page"':'').'>'.esc_html($section['label']).'</a>';
   }
   echo '</nav>';
  }
  if($selected!=='mine'){call_user_func($sections[$selected]['render']);return;}

  if(self::available())self::cards();else echo '<div class="card"><h2>Ingen aktive moduler ennå</h2><p>Hub &amp; Shape kan brukes uten andre plugins.</p></div>';
 }
 static function render(){
  // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only module navigation; sanitized keys and module access checks before rendering.
  $id=(isset($_GET['bfbh_module'])&&is_string($_GET['bfbh_module'])?sanitize_key(wp_unslash($_GET['bfbh_module'])):'');$tab=(isset($_GET['bfbh_tab'])&&is_string($_GET['bfbh_tab'])?sanitize_key(wp_unslash($_GET['bfbh_tab'])):'overview');$m=self::get($id);echo '<a class="bfbh-back" href="'.esc_url(BFBH_Business_Hub::view_url('modules')).'">← Mine moduler</a>';if(!self::access($id)){echo '<div class="card">Modulen er ikke tilgjengelig. Kontroller at modulen er aktivert.</div>';return;}call_user_func($m['render'],$tab);BFBH_Workspace::module_link($m); }
 static function action(){if(!BFBH_Business_Hub::allowed())wp_die('Ingen tilgang.','',['response'=>403]);check_admin_referer('bfbh_module_action','_bfbh_nonce'); $id=(isset($_POST['module'])&&is_string($_POST['module'])?sanitize_key(wp_unslash($_POST['module'])):'');$tab=(isset($_POST['module_tab'])&&is_string($_POST['module_tab'])?sanitize_key(wp_unslash($_POST['module_tab'])):'overview');$m=self::get($id);if(!self::access($id)||!is_callable($m['action']??null))wp_die('Ingen tilgang.','',['response'=>403]);call_user_func($m['action'],$tab);wp_safe_redirect(self::url($id,$tab));exit; }
 static function pref($key,$default=true){$p=(array)get_user_meta(get_current_user_id(),'bfbh_dashboard_v1',true);return array_key_exists($key,$p)?(bool)$p[$key]:$default;}
 /** Optional summary metadata: group, title, metric. Only nonnegative integer counts with matching labels are combined. */
 static function widgets(){
  $out=[];$summaries=[];
  foreach(self::registry() as $id=>$m){
   if(!self::access($id)||!is_callable($m['dashboard']??null))continue;
   foreach((array)call_user_func($m['dashboard']) as $key=>$w){
    if(!is_array($w)||!isset($w['label'],$w['value'],$w['tab']))continue;
    $w=array_merge($w,['module'=>$id,'name'=>$m['name']??$id]);$out[$id.'_'.$key]=$w;
    $s=$w['summary']??null;
    if(!is_array($s)||!is_int($w['value'])||$w['value']<0||!is_string($w['label']))continue;
    $group=$s['group']??null;$metric=$s['metric']??null;$title=$s['title']??null;
    if(!is_string($group)||!$group||sanitize_key($group)!==$group||!is_string($metric)||!$metric||sanitize_key($metric)!==$metric||!is_string($title)||!$title)continue;
    $k=$group.'_'.$metric;
    if(!isset($summaries[$k]))$summaries[$k]=['group'=>$group,'title'=>$title,'label'=>$w['label'],'sources'=>[]];
    if($summaries[$k]['label']!==$w['label']||$summaries[$k]['title']!==$title)continue;
    $summaries[$k]['sources'][$id]=$w;
   }
  }
  foreach($summaries as $k=>$s){
   if(count($s['sources'])<2)continue;
   $total=0;foreach($s['sources'] as $w)$total+=$w['value'];
   $key='bfbh_summary_'.$k;if(isset($out[$key]))continue;
   $out[$key]=['label'=>$s['label'],'value'=>$total,'tab'=>'','module'=>':summary-'.$s['group'],'name'=>$s['title'],'default'=>false,'compact'=>true,'summary_sources'=>array_values($s['sources'])];
  }
  return $out;
 }
 static function groups(){
  $groups=[];
  foreach(self::widgets() as $key=>$widget)$groups[$widget['module']][$key]=$widget;
  $order=(array)get_user_meta(get_current_user_id(),'bfbh_dashboard_order_'.get_current_blog_id(),true);
  $sorted=[];
  foreach($order as $id)if(is_string($id)&&isset($groups[$id]))$sorted[$id]=$groups[$id];
  return $sorted+$groups;
 }
 static function visible_boxes(){
  $boxes=[];
  foreach(self::groups() as $id=>$widgets){
   foreach($widgets as $key=>$widget){
    if(self::pref($key,$widget['default']??true))$boxes[$id][]=$widget;
   }
  }
  if(self::pref('welcome',!self::available()))$boxes[':welcome']=[];
  if(self::pref('shortcuts',true))$boxes[':shortcuts']=[];
  $ordered=[];
  foreach((array)get_user_meta(get_current_user_id(),'bfbh_dashboard_order_'.get_current_blog_id(),true) as $id){
   if(is_string($id)&&isset($boxes[$id]))$ordered[$id]=$boxes[$id];
  }
  return $ordered+$boxes;
 }
 static function save_positions(){
  if(!BFBH_Business_Hub::allowed()||!isset($_SERVER['REQUEST_METHOD'])||!is_string($_SERVER['REQUEST_METHOD'])||sanitize_key(wp_unslash($_SERVER['REQUEST_METHOD']))!=='post')wp_send_json_error(null,403);
  check_ajax_referer('bfbh_positions','nonce');
  $ids=isset($_POST['boxes'])&&is_array($_POST['boxes'])?array_values(map_deep(wp_unslash($_POST['boxes']),'sanitize_text_field')):[];
  $visible=self::visible_boxes();
  if(!$ids||count($visible)!==count($ids))wp_send_json_error(null,409);
  $seen=[];
  foreach($ids as $id){
   if(!is_string($id)||!isset($visible[$id])||isset($seen[$id]))wp_send_json_error(null,409);
   $seen[$id]=true;
  }
  $key='bfbh_dashboard_order_'.get_current_blog_id();
  $user=get_current_user_id();
  $prior=(array)get_user_meta($user,$key,true);
  // Keep hidden modules in their existing slots.
  $index=0;$next=[];
  foreach($prior as $id){
   if(!is_string($id))continue;
   if(isset($visible[$id])){if(isset($ids[$index]))$next[]=$ids[$index++];}
   else $next[]=$id;
  }
  $next=array_merge($next,array_slice($ids,$index));
  if(!update_user_meta($user,$key,$next)&&get_user_meta($user,$key,true)!==$next)wp_send_json_error(null,500);
  wp_send_json_success();
 }
 static function dashboard($group){
   $first=$group[0];
   $compact=!empty($first['compact']);
   if($compact){
    echo '<section class="bfbh-summary-box"><header><h2>'.esc_html($first['name']).'</h2><span>'.esc_html($first['caption']??'').'</span></header><div class="bfbh-summary-values">';
   }else echo '<h2>'.esc_html($first['name']).'</h2><div class="grid">';
   foreach($group as $w){
    $help=$compact&&is_string($w['help']??null)?trim($w['help']):'';
    if(isset($w['summary_sources'])){
     echo '<div class="card"><span>'.esc_html($w['label']).'</span><h3>'.esc_html((string)$w['value']).'</h3>';
     foreach($w['summary_sources'] as $source){
      echo '<p><a href="'.esc_url(self::url($source['module'],$source['tab'])).'">'.esc_html($source['name']).' · '.esc_html((string)$source['value']).'</a></p>';
     }
     echo '</div>';continue;
    }
    if($help!=='')echo '<div class="bfbh-explain">';
    echo '<a class="'.($compact?'bfbh-summary-link':'card bfbh-metric').'" href="'.esc_url(self::url($w['module'],$w['tab'])).'">';
    if($compact)echo '<span>'.esc_html($w['short_label']??$w['label']).'</span>';
    echo '<strong>'.esc_html($w['value']).'</strong>';
    if(!$compact)echo '<span>'.esc_html($w['label']).'</span>';
    echo '</a>';
    if($help!==''){
     $note=wp_unique_id('bfbh-note-');
     echo '<button type="button" class="bfbh-ask" aria-expanded="false" aria-controls="'.esc_attr($note).'" aria-label="'.esc_attr('Hva betyr '.($w['short_label']??$w['label']).'?').'"><span aria-hidden="true">?</span></button><span class="bfbh-note" role="tooltip" hidden id="'.esc_attr($note).'">'.esc_html($help).'</span></div>';
    }
   }
   echo '</div>';
   if($compact)echo '</section>';
 }
 static function dash_form($home=false){echo '<form method="post" action="'.esc_url(BFBH_Business_Hub::view_url('settings')).'">';wp_nonce_field('bfbh_dashboard_save','_bfbh_nonce');echo '<input type="hidden" name="bfbh_action" value="dashboard_save">';if($home)echo '<input type="hidden" name="dashboard_home" value="1">';}
 static function hide_form($key){self::dash_form();echo '<input type="hidden" name="hide" value="'.esc_attr($key).'"><button class="bfbh-dismiss" aria-label="Skjul seksjon" title="Skjul seksjon" type="submit">×</button></form>';}
 static function dashboard_settings($home=false){echo '<div class="card" id="'.($home?'bfbh-dashboard-home':'bfbh-dashboard-settings').'"><h2>Tilpass oversikten</h2><p>Velg hva du vil se på forsiden.</p>';self::dash_form($home);
  $fields=['welcome'=>['Velkomstboks',!self::available()],'shortcuts'=>['Snarveier',true]];
  echo '<h3 class="bfbh-dash-group">Hub &amp; Shape</h3>';
  foreach($fields as $key=>$field)echo '<label class="check"><input type="checkbox" name="dashboard[]" value="'.esc_attr($key).'" '.checked(self::pref($key,$field[1]),true,false).'> '.esc_html($field[0]).'</label>';
  $groups=self::groups();
  echo '<div class="bfbh-order">';
  foreach($groups as $id=>$widgets){
   $first=reset($widgets);
   echo '<div class="bfbh-order-item"><h3>'.esc_html($first['name']).'</h3>';
   foreach($widgets as $key=>$w)echo '<label class="check"><input type="checkbox" name="dashboard[]" value="'.esc_attr($key).'" '.checked(self::pref($key,$w['default']??true),true,false).'> '.esc_html($w['label']).'</label>';
   echo '</div>';
  }
  echo '</div><div role="status" class="bfbh-order-message"></div>';
  if(!$groups)echo '<p class="muted">Ingen statistikkvalg fra aktive moduler er registrert. Se Mine produkter under Innstillinger for versjon og modulstatus.</p>';echo '<button type="submit">Lagre oversikt</button></form>';
 // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only acknowledgement; no state changes.
 if(!$home&&isset($_GET['dashboard_saved']))echo '<p role="status">Oversikten er lagret.</p>';echo '</div>';}
 static function save_dashboard(){if(!BFBH_Business_Hub::allowed())wp_die('Ingen tilgang.','',['response'=>403]);check_admin_referer('bfbh_dashboard_save','_bfbh_nonce'); $p=(array)get_user_meta(get_current_user_id(),'bfbh_dashboard_v1',true);$hide=isset($_POST['hide'])&&is_string($_POST['hide'])?sanitize_key(wp_unslash($_POST['hide'])):'';if(in_array($hide,['welcome','shortcuts'],true)){$p[$hide]=false;$dest=BFBH_Business_Hub::view_url('home');}else{
  $selected=[];if(isset($_POST['dashboard'])&&is_array($_POST['dashboard'])){$selected=array_map('sanitize_key',wp_unslash($_POST['dashboard']));}foreach(array_merge(['welcome','shortcuts'],array_keys(self::widgets())) as $key)$p[$key]=in_array($key,$selected,true);$dest=(isset($_POST['dashboard_home'])&&is_string($_POST['dashboard_home'])?sanitize_key(wp_unslash($_POST['dashboard_home'])):'')==='1'?add_query_arg('dashboard_saved','1',BFBH_Business_Hub::view_url('home')):add_query_arg('dashboard_saved','1',BFBH_Business_Hub::view_url('settings')).'#bfbh-dashboard-settings';}update_user_meta(get_current_user_id(),'bfbh_dashboard_v1',$p);wp_safe_redirect($dest);exit;}
}
