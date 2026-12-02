/* Shared JSON fetch helpers for PMK modules (Koha REST / svc / light CORS). */
(function (window) {
    'use strict';
    if (window.PMKHttp) return;

    function getSerialQueue(options) {
        options = options || {};
        const globalKey = options.globalKey || 'DracKohaSerialQueue';
        if (window[globalKey]) return window[globalKey];

        let tail = Promise.resolve();
        let lastEnd = 0;
        const minGap = Number(options.minGap) > 0 ? Number(options.minGap) : 300;

        const run = function (task) {
            const job = tail.catch(function () {}).then(async function () {
                const wait = Math.max(0, minGap - (Date.now() - lastEnd));
                if (wait) await new Promise(function (resolve) { setTimeout(resolve, wait); });
                try {
                    return await task();
                } finally {
                    lastEnd = Date.now();
                }
            });
            tail = job.catch(function () {});
            return job;
        };

        const queue = {
            run: run,
            fetch: function (url, init) { return run(function () { return fetch(url, init); }); },
            get pending() { return tail; }
        };
        window[globalKey] = queue;
        return queue;
    }

    async function getJson(url, options) {
        options = options || {};
        const fetchFn = options.fetch
            || (options.queue && typeof options.queue.fetch === 'function' && options.queue.fetch.bind(options.queue))
            || fetch;

        let timeoutId = null;
        let localController = null;
        let signal = options.signal || null;
        if (!signal && Number(options.timeout) > 0 && typeof AbortController !== 'undefined') {
            localController = new AbortController();
            signal = localController.signal;
            timeoutId = window.setTimeout(function () {
                try { localController.abort(); } catch (_) { /* ignore */ }
            }, Number(options.timeout));
        }

        const init = {
            method: options.method || 'GET',
            credentials: options.credentials != null ? options.credentials : 'same-origin',
            headers: Object.assign({ Accept: 'application/json' }, options.headers || {})
        };
        if (options.cache) init.cache = options.cache;
        if (options.mode) init.mode = options.mode;
        if (signal) init.signal = signal;

        try {
            const response = await fetchFn(String(url), init);
            if (!response.ok) {
                const label = options.errorLabel || 'Koha HTTP';
                const err = new Error(label + ' ' + response.status);
                err.status = response.status;
                err.response = response;
                throw err;
            }
            const data = await response.json();
            if (options.withResponse) return { data: data, response: response };
            return data;
        } finally {
            if (timeoutId) window.clearTimeout(timeoutId);
        }
    }

    window.PMKHttp = {
        version: '1.1.0',
        getJson: getJson,
        getSerialQueue: getSerialQueue
    };
    window.PMKConfig && window.PMKConfig.services && window.PMKConfig.services.register
        && window.PMKConfig.services.register('http', window.PMKHttp);
})(window);
