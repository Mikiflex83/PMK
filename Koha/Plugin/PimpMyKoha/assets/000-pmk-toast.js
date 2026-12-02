/* Toasts PMK : primitive commune pour toast / showToast / notify / copyToast.
   Chaque module garde ses classes CSS et durées ; l’API centralise le DOM,
   l’accessibilité (role / aria-live) et le timer de fermeture. */
(function (window, document) {
    'use strict';
    if (window.PMKToast) return;

    function normalizeKind(kind) {
        if (kind === true || kind === 1) return 'error';
        const value = String(kind == null ? 'info' : kind).toLowerCase();
        if (value === 'err' || value === 'error' || value === 'danger' || value === 'fail') return 'error';
        if (value === 'ok' || value === 'success') return 'ok';
        if (value === 'warn' || value === 'warning') return 'warning';
        return value || 'info';
    }

    function show(message, options) {
        options = options && typeof options === 'object' ? options : {};
        const kind = normalizeKind(options.kind != null ? options.kind : options.type);
        const duration = options.duration == null ? 3200 : Number(options.duration);
        const container = options.container || document.body;
        if (!container) return null;

        if (options.replaceSelector) {
            document.querySelectorAll(options.replaceSelector).forEach(function (node) {
                node.remove();
            });
        }

        let el = options.target || null;
        if (!el && options.id) el = document.getElementById(options.id);
        const created = !el;
        if (!el) {
            el = document.createElement(options.tagName || 'div');
            if (options.id) el.id = options.id;
            container.appendChild(el);
        }

        if (typeof options.className === 'function') el.className = options.className(kind);
        else if (options.className != null) el.className = String(options.className);

        if (options.visibleClass) el.classList.add(options.visibleClass);
        if (options.errorClass) el.classList.toggle(options.errorClass, kind === 'error');

        const role = options.role || (kind === 'error' ? 'alert' : 'status');
        const ariaLive = options.ariaLive || (kind === 'error' ? 'assertive' : 'polite');
        if (options.role !== false) el.setAttribute('role', role);
        if (options.ariaLive !== false) el.setAttribute('aria-live', ariaLive);

        if (options.style && typeof options.style === 'object') Object.assign(el.style, options.style);
        if (options.cssText) el.style.cssText = options.cssText;

        if (typeof options.render === 'function') options.render(el, message, kind);
        else el.textContent = message == null ? '' : String(message);

        if (typeof options.onCreate === 'function') options.onCreate(el, kind);

        const timerKey = options.timerKey || '__pmkToastTimer';
        if (el[timerKey]) clearTimeout(el[timerKey]);

        const close = function () {
            if (typeof options.onClose === 'function') {
                options.onClose(el, kind);
                return;
            }
            if (options.visibleClass) el.classList.remove(options.visibleClass);
            if (options.clearOnClose) {
                el.textContent = '';
                if (options.clearClassOnClose) el.className = '';
            }
            if (options.removeOnClose === true || (options.removeOnClose !== false && created && !options.target && !options.keep)) {
                if (options.fadeMs) {
                    window.setTimeout(function () {
                        if (el && el.isConnected) el.remove();
                    }, options.fadeMs);
                } else if (el && el.isConnected) {
                    el.remove();
                }
            }
        };

        if (duration > 0) {
            el[timerKey] = window.setTimeout(function () {
                if (options.visibleClass && options.fadeMs) {
                    el.classList.remove(options.visibleClass);
                    window.setTimeout(function () {
                        if (options.removeOnClose === true || (created && !options.target && !options.keep && options.removeOnClose !== false)) {
                            if (el && el.isConnected) el.remove();
                        }
                        if (options.clearOnClose) {
                            el.textContent = '';
                            if (options.clearClassOnClose) el.className = '';
                        }
                    }, options.fadeMs);
                } else {
                    close();
                }
            }, duration);
        }

        return { element: el, close: close, kind: kind };
    }

    const api = { version: '1.0.0', show: show, normalizeKind: normalizeKind };
    window.PMKToast = api;
    if (window.PMKConfig && window.PMKConfig.services && typeof window.PMKConfig.services.register === 'function') {
        window.PMKConfig.services.register('toast', api);
    }
})(window, document);
