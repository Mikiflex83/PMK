/* Shared HTML escaping for PMK plugin UI and modules.
 * Provides a Mozilla no-unsanitized-compatible tagged template (escapeHTML)
 * and a plain escapeHtml(value) helper. Prefer textContent / DOM APIs when
 * possible; use these only when HTML markup is required.
 */
(function (window) {
    'use strict';
    if (window.PMKEscape && window.escapeHTML) return;

    function escapeHtml(value) {
        return String(value === undefined || value === null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Tagged template: escapeHTML`<b>${user}</b>` — required shape for
    // eslint-plugin-no-unsanitized default allowlist.
    function escapeHTML(strings) {
        var out = '';
        var values = Array.prototype.slice.call(arguments, 1);
        for (var i = 0; i < strings.length; i++) {
            out += strings[i];
            if (i < values.length) out += escapeHtml(values[i]);
        }
        return out;
    }

    function setText(node, value) {
        if (!node) return node;
        node.textContent = value === undefined || value === null ? '' : String(value);
        return node;
    }

    window.PMKEscape = {
        escapeHtml: escapeHtml,
        escapeHTML: escapeHTML,
        setText: setText
    };
    window.escapeHTML = escapeHTML;
    window.escapeHtml = window.escapeHtml || escapeHtml;
})(window);
