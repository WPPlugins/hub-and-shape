<?php
defined('ABSPATH') || exit;
final class BFBH_Module_Cards {
    static function render(){
        $list=BFBH_Modules::registry();
        uasort($list,static function($a,$b){return strnatcasecmp((string)($a['name']??''),(string)($b['name']??''));});
        echo '<div class="bfbh-owned">';
        foreach($list as $id=>$m){
            if(!BFBH_Modules::access($id))continue;
            $card=apply_filters('bfbh_module_card_v1',['icon'=>'grid','status'=>'Aktiv','line'=>''],$id);
            if(!is_array($card))$card=[];
            $name=$m['name']??$id;
            $paths=[
                'chart'=>'M3 3v18h18M8 16v-4m5 4V5m5 11V9',
                'people'=>'M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M2 20v-1a6.5 6 0 0 1 13 0v1M16 5a3.5 3.5 0 0 1 0 6.5M18 14a6 6 0 0 1 4 6',
                'calendar'=>'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15h3',
                'gift'=>'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C2 8 5 0 9 4l3 4c10 0 7-8 3-4z'
            ];
            $icon=$paths[$card['icon']??'grid']??'';
            echo '<article><header><span aria-hidden="true">';
            if($icon)echo '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'.esc_attr($icon).'"/></svg>';
            else echo '<img src="'.esc_url(BFBH_Business_Hub::logo_url()).'" width="38" height="38" alt="">';
            echo '</span><h2>'.esc_html($name).'</h2><small>'.esc_html($card['status']??'Aktiv').'</small></header>';
            if(!empty($card['line']))echo '<p>'.esc_html($card['line']).'</p>';
            echo '<div class="bfbh-own-foot"><a class="bfbh-action" href="'.esc_url(BFBH_Modules::url($id)).'">Åpne '.esc_html($name).'</a>';
            if(!empty($card['fields'])&&is_array($card['fields'])){
                echo '<details><summary><span>Se abonnement</span><span>Skjul detaljer</span></summary><div class="bfbh-own-data"><h3>Ditt abonnement</h3><dl>';
                foreach($card['fields'] as $label=>$value)if(is_scalar($value))echo '<div><dt>'.esc_html($label).'</dt><dd>'.esc_html($value).'</dd></div>';
                echo '</dl>';
                if(!empty($card['terms'])&&is_string($card['terms']))echo '<details><summary>Se kjøpsvilkår</summary><p>'.nl2br(esc_html($card['terms'])).'</p></details>';
                if(!empty($card['contact']) && is_email($card['contact']))echo '<a href="'.esc_url('mailto:'.$card['contact'].'?subject='.rawurlencode('Abonnement – '.$name)).'">Kontakt oss om abonnementet</a>';
                echo '</div></details>';
            }
            echo '</div></article>';
        }
        echo '</div>';
    }
}
