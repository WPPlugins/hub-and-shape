<?php
defined('ABSPATH') || exit;

final class BFBH_Workspace {
    static function module_link($module){
        if(!BFBH_Business_Hub::allowed() || empty($module['admin_page']))return;
        $args=['page'=>sanitize_key($module['admin_page'])];
        if(!empty($module['admin_tab']))$args['tab']=sanitize_key($module['admin_tab']);
        echo '<p class="bfbh-wp-link"><a href="'.esc_url(add_query_arg($args,admin_url('admin.php'))).'">Flere innstillinger i WordPress</a></p>';
    }
    static function admin_back_assets(){
        global $plugin_page;
        if(!BFBH_Business_Hub::allowed() || !is_string($plugin_page))return;
        $page=sanitize_key($plugin_page);
        if(!$page)return;
        $show=$page==='bfbh-settings';
        if(!$show){
            foreach(BFBH_Modules::registry() as $module){
                if(($module['admin_page']??'')===$page){$show=true;break;}
            }
        }
        if($show)wp_enqueue_style('bfbh-admin-back',plugins_url('assets/admin-back.css',dirname(__DIR__).'/hub-and-shape.php'),[],BFBH_Business_Hub::VERSION);
    }
    static function admin_back(){
        global $plugin_page;
        if(!BFBH_Business_Hub::allowed() || !is_string($plugin_page))return;
        $page=sanitize_key($plugin_page);
        if(!$page)return;
        $url='';$name='Hub & Shape';
        if($page==='bfbh-settings')$url=BFBH_Business_Hub::view_url('account');
        else foreach(BFBH_Modules::registry() as $id=>$m){
            if(($m['admin_page']??'')!==$page)continue;
            $available=BFBH_Modules::access($id);
            $url=$available?BFBH_Modules::url($id):BFBH_Business_Hub::view_url('modules');
            if($available)$name=$m['name'].' i Hub & Shape';
            break;
        }
        if($url)echo '<p class="bfbh-admin-back"><a class="button" href="'.esc_url($url).'">← Tilbake til '.esc_html($name).'</a></p>';
    }
    static function profile(){
        $updates=get_site_transient('update_plugins');
        $pending=[];
        foreach(BFBH_Versions::inventory() as $item){
            if(!empty($item['file']) && isset($updates->response[$item['file']]))$pending[]=$item['name'];
        }
        $status=$pending?'Oppdatering tilgjengelig for '.implode(', ',$pending):(!empty($updates->last_checked)?'Se versjoner og oppdateringer':'Oppdateringer er ikke kontrollert ennå');
        ?>
        <section class="card bfbh-state"><h2>På denne enheten</h2>
        <p id="bfbh-network">Sjekker tilkoblingen …</p>
        <a href="<?php echo esc_url(BFBH_Business_Hub::view_url('install')); ?>" id="bfbh-device">Installer Hub &amp; Shape</a>
        <a href="<?php echo esc_url(BFBH_Business_Hub::view_url('settings').'#bfbh-push-card'); ?>" id="bfbh-alerts">Varsler på denne enheten</a>
        <a href="<?php echo esc_url(BFBH_Business_Hub::view_url('settings').'#bfbh-versions'); ?>"><?php echo esc_html($status); ?></a>
        </section>
        <details class="card bfbh-state"><summary>WordPress</summary>
        <a href="<?php echo esc_url(admin_url()); ?>">Åpne kontrollpanelet</a>
        <a href="<?php echo esc_url(admin_url('admin.php?page=bfbh-settings')); ?>">Administrer Hub &amp; Shape</a>
        <?php if(current_user_can('activate_plugins')): ?><a href="<?php echo esc_url(admin_url('plugins.php')); ?>">Administrer utvidelser</a><?php endif; ?>
        </details><?php
    }
    static function guard(){
        $modules=[];
        foreach(BFBH_Modules::registry() as $id=>$module){
            if(BFBH_Modules::access($id))$modules[$id]=$module['name']??$id;
        }
        ?>
        <div id="bfbh-offline" role="alert" hidden>Du er frakoblet. Hold siden åpen til du har nett igjen, og lagre da.</div>
        <dialog id="bfbh-leave" aria-labelledby="bfbh-leave-title" data-modules="<?php echo esc_attr(wp_json_encode($modules)); ?>" data-home="<?php echo esc_url(BFBH_Business_Hub::url()); ?>">
        <h2 id="bfbh-leave-title">Du har ulagrede endringer</h2>
        <p>Hvis du går videre nå, mister du endringene.</p>
        <button type="button" id="bfbh-stay" autofocus>Fortsett å redigere</button>
        <button type="button" id="bfbh-save-first">Lagre her</button>
        <button type="button" id="bfbh-discard">Gå videre uten å lagre</button>
        </dialog><?php
    }
}
add_action('admin_enqueue_scripts',['BFBH_Workspace','admin_back_assets']);
add_action('in_admin_header',['BFBH_Workspace','admin_back']);
