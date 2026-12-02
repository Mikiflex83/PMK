/* Compatibility entry point (alias of 004-calcul-duree-pret-detail.js).
 * Settings and rendering are unified in relative-dates / 070-date-utils.js. */
(function () {
    'use strict';
    if (window.VC_DATE_UTILS || document.querySelector('script[data-pmk-date-runtime]')) return;
    const current=document.currentScript;
    if (!current || !current.src) return;
    const script=document.createElement('script');
    script.dataset.pmkDateRuntime='1';
    script.src=new URL('070-date-utils.js',current.src).href;
    document.head.appendChild(script);
})();
