/* Shared helpers for PMK module loaders (066/071/075 and similar).
   Keeps runtime URL resolution, disabled masks and script injection in one place. */
(function (window, document) {
    'use strict';
    if (window.PMKModuleLoader) return;

    function assetUrl(file, fallbackPath) {
        if (window.PMKPlugin && typeof window.PMKPlugin.assetUrl === 'function') {
            return window.PMKPlugin.assetUrl(file);
        }
        return fallbackPath || ('/public/koha-scripts/' + file);
    }

    function findScript(scriptId, srcPattern) {
        const byId = scriptId ? document.getElementById(scriptId) : null;
        if (byId) return byId;
        if (!srcPattern) return null;
        return Array.from(document.scripts || []).find(function (script) {
            return srcPattern.test(String(script.src || ''));
        }) || null;
    }

    function waitUntil(predicate, timeoutMs) {
        const limit = Number(timeoutMs) > 0 ? Number(timeoutMs) : 5000;
        if (predicate()) return Promise.resolve(true);
        return new Promise(function (resolve) {
            const started = Date.now();
            const timer = window.setInterval(function () {
                if (predicate()) {
                    window.clearInterval(timer);
                    resolve(true);
                    return;
                }
                if (Date.now() - started >= limit) {
                    window.clearInterval(timer);
                    resolve(false);
                }
            }, 50);
        });
    }

    function ensureStyle(styleId, cssText) {
        let style = document.getElementById(styleId);
        if (style) return style;
        style = document.createElement('style');
        style.id = styleId;
        style.textContent = cssText;
        document.head.appendChild(style);
        return style;
    }

    function setDisabledClass(className, disabled) {
        document.documentElement.classList.toggle(className, !!disabled);
    }

    function loadScript(options) {
        const scriptId = options.id;
        const url = options.url;
        const existing = options.existing || findScript(scriptId, options.srcPattern);
        return new Promise(function (resolve) {
            const script = existing || document.createElement('script');
            if (scriptId) script.id = scriptId;
            script.src = url;
            script.async = options.async !== false;
            script.dataset.pmkControlled = '1';
            script.addEventListener('load', function () { resolve({ ok: true, script: script }); }, { once: true });
            script.addEventListener('error', function () { resolve({ ok: false, script: script }); }, { once: true });
            if (!script.isConnected) document.head.appendChild(script);
        });
    }

    window.PMKModuleLoader = {
        version: '1.0.0',
        assetUrl: assetUrl,
        findScript: findScript,
        waitUntil: waitUntil,
        ensureStyle: ensureStyle,
        setDisabledClass: setDisabledClass,
        loadScript: loadScript
    };
    window.PMKConfig?.services?.register?.('module-loader', window.PMKModuleLoader);
})(window, document);
