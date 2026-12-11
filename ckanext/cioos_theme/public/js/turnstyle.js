async function turnstileLoad() {
    // const urlSearchParams = new URLSearchParams(window.location.search);
    // const params = Object.fromEntries(urlSearchParams.entries());
    // console.log(params);
    // if(Object.keys(Object.fromEntries(urlSearchParams.entries())).filter((k) => { return k != 'page' }).length == 0){
    //     return
    // }


    // No key configured, no interstitial. Turnstile keys are issued per
    // domain, so there is no sensible default for a theme shared across every
    // CIOOS deployment - this used to fall back to the Hakai catalogue's key,
    // which meant any other site that loaded this asset put up a challenge
    // widget pointing at Hakai's domain. Set `ckan.cioos.turnstile_site_key`
    // to switch it on.
    if (!window.CIOOS_TURNSTILE_SITEKEY) {
        return
    }

    cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("cf_turnstile_token="))
    if (cookie) {
    return
    }

    // A simple modal to contain Cloudflare Turnstile
    let overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.right = '0';
    overlay.style.bottom = '0';
    overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
    overlay.style.border = '1px solid grey';
    overlay.style.zIndex = '10000';
    overlay.style.display = 'none';
    overlay.innerHTML = '<p style="color: white; text-align: center; margin-top: 50vh;">One more step before you proceed...</p><div style="display: flex; flex-wrap: nowrap; align-items: center; justify-content: center;" id="turnstile_widget"></div>';
    document.body.appendChild(overlay);

    overlay.style.display = 'block';

    await new Promise((resolve, reject) => {
    turnstile.render('#turnstile_widget', {
        // Set from `ckan.cioos.turnstile_site_key` in base.html.
        'sitekey': window.CIOOS_TURNSTILE_SITEKEY,
        //'sitekey': '1x00000000000000000000AA',
        'error-callback': function (e) {
            overlay.style.display = 'none';
            reject(e);
        },
        'callback': async function (token) {
        const rawResponse = await fetch(window.location.protocol + "//" + window.location.hostname + "/cf/submit",
        //const rawResponse = await fetch(window.location.protocol + "//" + window.location.hostname + ":9988/submit",
            {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Access-Control-Allow-Headers': '*',
                'Access-Control-Expose-Headers': '*'
            },
            body: JSON.stringify({ 'cf-turnstile-response': token, })
            }
        );
        overlay.style.display = 'none';
        },
    })
    })
}

// turnstileLoad only ever runs as the onload callback of Cloudflare's api.js,
// which used to be injected through `ckan.template_head_end`. CKAN 2.11
// removed that config option (and `ckan.template_footer_end` with it), so the
// script tag silently stopped being emitted and nothing called this - the
// interstitial was simply absent. Load it here instead: the callback is
// already defined by this point, so there is no race between an async script
// from Cloudflare's CDN and this file, which a head-injected tag always had.
if (window.CIOOS_TURNSTILE_SITEKEY) {
    const turnstileApi = document.createElement('script');
    turnstileApi.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=turnstileLoad';
    turnstileApi.async = true;
    turnstileApi.defer = true;
    document.head.appendChild(turnstileApi);
}
