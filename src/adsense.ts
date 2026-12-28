export const adsensePublisher = 'ca-pub-2047576600281805';
export const adsEnabled = true;

export const adSlots: Record<string, string> = {
  hero_leaderboard: '6715403966',
  mid_content_1: '3163885774',
  mid_content_2: '7206358557',
  after_faq: '5893276886',
  mobile_anchor: '6664147080',
  sidebar_ad: '8659041023',
};

export const EXCLUDED_AD_SLUGS = new Set<string>([
  'about',
  'contact',
  'privacy-policy',
  'terms-and-conditions',
  '404',
]);

export function shouldShowManualAds(slugKey: string, isNoindex = false): boolean {
  if (!adsEnabled) return false;
  if (isNoindex) return false;
  if (EXCLUDED_AD_SLUGS.has(slugKey)) return false;
  return true;
}

export function buildAdUnit(
  slotKey: string,
  format = 'auto',
  sizeStyle = 'banner'
): string {
  if (!adsEnabled) {
    return '<!-- Ads disabled -->';
  }
  const slotId = adSlots[slotKey] ?? '';
  if (!slotId || slotId.includes('SLOT_ID')) {
    return `<!-- AD SETUP NEEDED: ${slotKey} -->`;
  }
  const styles: Record<string, string> = {
    banner: 'display:block;width:100%;max-width:1120px;margin:1.5rem auto;padding:0 12px;text-align:center;min-height:90px;overflow:hidden;box-sizing:border-box;',
    rect: 'display:block;width:100%;max-width:1120px;margin:1.75rem auto;padding:0 12px;text-align:center;min-height:250px;overflow:hidden;box-sizing:border-box;',
    square: 'display:block;width:100%;max-width:1120px;margin:1.5rem auto;padding:0 12px;text-align:center;min-height:280px;overflow:hidden;box-sizing:border-box;',
    mobile: 'display:inline-block;width:320px;height:50px;',
  };
  const style = styles[sizeStyle] ?? styles.banner;
  return `
    <div class="ad-container" aria-label="Advertisement" style="${style}">
        <div style="font-size:10px;line-height:1;letter-spacing:.08em;text-transform:uppercase;color:#94a3b8;margin:0 0 6px;">Advertisement</div>
        <ins class="adsbygoogle"
             style="display:block;width:100%;"
             data-ad-client="${adsensePublisher}"
             data-ad-slot="${slotId}"
             data-ad-format="${format}"
             data-full-width-responsive="true"></ins>
        <script>(function(){var s=document.currentScript,ins=s&&s.previousElementSibling;function tryPush(){if(!ins||ins.getAttribute('data-ac-pushed'))return;var w=ins.getBoundingClientRect().width||ins.offsetWidth||0;if(w>0){ins.setAttribute('data-ac-pushed','1');try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}}else if(!ins.getAttribute('data-ac-waited')){ins.setAttribute('data-ac-waited','1');window.addEventListener('load',tryPush,{once:true});window.addEventListener('resize',tryPush,{once:true});}}tryPush();})();</script>
    </div>`;
}

export function adAboveHero(): string {
  return buildAdUnit('hero_leaderboard', 'auto', 'banner');
}

export function adMidContent1(): string {
  return buildAdUnit('mid_content_1', 'auto', 'rect');
}

export function adMidContent2(): string {
  return buildAdUnit('mid_content_2', 'auto', 'rect');
}

export function adAfterFAQ(): string {
  return buildAdUnit('after_faq', 'auto', 'rect');
}

export function adSidebar(): string {
  return buildAdUnit('sidebar_ad', 'auto', 'square');
}

export function adMobileAnchor(): string {
  if (!adsEnabled) return '<!-- Ads disabled -->';
  const slotId = adSlots.mobile_anchor ?? '';
  if (!slotId || slotId.includes('SLOT_ID')) return '';
  return `
    <div id="mobile-anchor-ad" style="position:fixed;bottom:0;left:0;right:0;text-align:center;background:#fff;border-top:1px solid #e2e8f0;padding:4px;z-index:9999;display:none;">
        <ins class="adsbygoogle"
             style="display:inline-block;width:320px;height:50px"
             data-ad-client="${adsensePublisher}"
             data-ad-slot="${slotId}"></ins>
    </div>
    <script>
    (function() {
        if (window.innerWidth < 640) {
            var el = document.getElementById("mobile-anchor-ad");
            if (el) {
                el.style.display = "block";
                document.body.style.paddingBottom = "60px";
                var ins = el.querySelector('ins.adsbygoogle');
                if (ins && !ins.getAttribute('data-ac-pushed')) {
                    var w = ins.getBoundingClientRect().width || ins.offsetWidth || 0;
                    if (w > 0) {
                        ins.setAttribute('data-ac-pushed', '1');
                        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
                    }
                }
            }
        }
    })();
    </script>`;
}

export function adForCurrentPage(uri = ''): string {
  if (uri.includes('/real-estate/')) return adMidContent1();
  if (uri.includes('/finance/')) return adMidContent1();
  if (uri.includes('/health/')) return adMidContent2();
  return adMidContent1();
}

export function trackAdImpression(_slotName: string): string {
  return '';
}

