/* Shared helpers for PMK module loaders (066/071/075 and similar).
   Keeps runtime URL resolution, disabled masks and script injection in one place. */
(function (window, document) {
    'use strict';
    if (window.PMKModuleLoader) return;

    const pendingByUrl = new Map();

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

    function absoluteUrl(url) {
        try {
            return new URL(url, window.location.href).href;
        } catch (_) {
            return String(url || '');
        }
    }

    /**
     * Inject a classic <script src>.
     * - string URL → Promise<script> (rejects on error)
     * - options object:
     *   { url, id?, srcPattern?, existing?, async?, timeout?, reject?,
     *     dedupe?, treatExistingAsLoaded?, loadingAttr?, loadedAttr? }
     *   Legacy (reject !== true): Promise<{ ok, script }>
     *   When reject:true: Promise<script>
     */
    function loadScript(optionsOrUrl) {
        const fromString = typeof optionsOrUrl === 'string';
        const options = fromString
            ? { url: optionsOrUrl, reject: true }
            : Object.assign({}, optionsOrUrl || {});
        const url = options.url;
        if (!url) {
            return Promise.reject(new Error('PMKModuleLoader.loadScript: url manquant'));
        }

        const absolute = absoluteUrl(url);
        const rejectErrors = fromString || options.reject === true;
        const dedupe = options.dedupe !== false;
        const cacheKey = dedupe ? absolute : null;

        if (cacheKey && pendingByUrl.has(cacheKey)) {
            return pendingByUrl.get(cacheKey);
        }

        const promise = new Promise(function (resolve, reject) {
            const scriptId = options.id;
            let existing = options.existing || findScript(scriptId, options.srcPattern);
            if (!existing && absolute) {
                existing = Array.from(document.scripts || []).find(function (script) {
                    return script.src === absolute;
                }) || null;
            }

            const loadedAttr = options.loadedAttr || 'pmkLoaded';
            const loadingAttr = options.loadingAttr || 'pmkLoading';

            function succeed(script) {
                if (script) {
                    try {
                        delete script.dataset[loadingAttr];
                        script.dataset[loadedAttr] = '1';
                    } catch (_) { /* ignore */ }
                }
                if (rejectErrors) resolve(script);
                else resolve({ ok: true, script: script });
            }

            function fail(script, message) {
                if (script && script.dataset) {
                    try { delete script.dataset[loadingAttr]; } catch (_) { /* ignore */ }
                }
                if (script && options.removeOnError !== false && script.parentNode && !options.existing) {
                    try { script.remove(); } catch (_) { /* ignore */ }
                }
                if (rejectErrors) reject(new Error(message || ('Impossible de charger ' + absolute)));
                else resolve({ ok: false, script: script });
            }

            if (existing) {
                if (existing.dataset && existing.dataset[loadedAttr] === '1') {
                    succeed(existing);
                    return;
                }
                if (existing.dataset && existing.dataset[loadingAttr] === '1') {
                    const timer = Number(options.timeout) > 0
                        ? window.setTimeout(function () {
                            fail(existing, 'Délai de chargement dépassé : ' + absolute);
                        }, Number(options.timeout))
                        : null;
                    existing.addEventListener('load', function () {
                        if (timer) window.clearTimeout(timer);
                        succeed(existing);
                    }, { once: true });
                    existing.addEventListener('error', function () {
                        if (timer) window.clearTimeout(timer);
                        fail(existing, 'Impossible de charger ' + absolute);
                    }, { once: true });
                    return;
                }
                if (options.treatExistingAsLoaded !== false) {
                    // External script already in the DOM: load may have already fired.
                    succeed(existing);
                    return;
                }
            }

            const script = existing || document.createElement('script');
            if (scriptId) script.id = scriptId;
            script.async = options.async !== false;
            script.dataset.pmkControlled = '1';
            script.dataset[loadingAttr] = '1';
            if (!existing) script.src = absolute || url;

            const timer = Number(options.timeout) > 0
                ? window.setTimeout(function () {
                    fail(script, 'Délai de chargement dépassé : ' + absolute);
                }, Number(options.timeout))
                : null;

            script.addEventListener('load', function () {
                if (timer) window.clearTimeout(timer);
                succeed(script);
            }, { once: true });
            script.addEventListener('error', function () {
                if (timer) window.clearTimeout(timer);
                fail(script, 'Impossible de charger ' + absolute);
            }, { once: true });

            if (!script.isConnected) document.head.appendChild(script);
        });

        if (cacheKey) {
            pendingByUrl.set(cacheKey, promise);
            const clear = function () {
                if (pendingByUrl.get(cacheKey) === promise) pendingByUrl.delete(cacheKey);
            };
            // Keep successful loads cached; drop failed ones so callers can retry.
            promise.then(function (result) {
                const ok = rejectErrors ? true : !!(result && result.ok);
                if (!ok) clear();
            }, clear);
        }

        return promise;
    }

    window.PMKModuleLoader = {
        version: '1.1.0',
        assetUrl: assetUrl,
        findScript: findScript,
        waitUntil: waitUntil,
        ensureStyle: ensureStyle,
        setDisabledClass: setDisabledClass,
        loadScript: loadScript
    };
    window.PMKConfig && window.PMKConfig.services && window.PMKConfig.services.register
        && window.PMKConfig.services.register('module-loader', window.PMKModuleLoader);
})(window, document);
