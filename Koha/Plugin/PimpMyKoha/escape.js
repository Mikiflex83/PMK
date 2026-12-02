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

    // Assign pre-built HTML via DOMParser (no innerHTML sink). Callers must still
    // escape untrusted values when composing the string (escapeHtml / escapeHTML).
    // Scripts are recreated in the destination document: adopting <script> nodes
    // from a DOMParser document clears their text in Chromium.
    function setHTML(node, html) {
        if (!node) return node;
        var doc = new DOMParser().parseFromString(
            String(html === undefined || html === null ? '' : html),
            'text/html'
        );
        var scripts = [];
        var scriptNodes = doc.querySelectorAll('script');
        for (var s = 0; s < scriptNodes.length; s++) {
            var script = scriptNodes[s];
            var attrs = [];
            for (var a = 0; a < script.attributes.length; a++) {
                attrs.push([script.attributes[a].name, script.attributes[a].value]);
            }
            scripts.push({ attrs: attrs, text: script.textContent || '' });
            script.parentNode.removeChild(script);
        }
        while (node.firstChild) node.removeChild(node.firstChild);
        var children = Array.prototype.slice.call(doc.body.childNodes);
        for (var i = 0; i < children.length; i++) {
            node.appendChild(node.ownerDocument.importNode(children[i], true));
        }
        for (var j = 0; j < scripts.length; j++) {
            var el = node.ownerDocument.createElement('script');
            // Keep parity with Element#innerHTML: inserted scripts must not run
            // until a caller rebuilds them (see 138 executeScript).
            el.setAttribute('type', 'application/pmk-pending-script');
            for (var k = 0; k < scripts[j].attrs.length; k++) {
                var attrName = scripts[j].attrs[k][0];
                var attrValue = scripts[j].attrs[k][1];
                if (attrName === 'type') el.setAttribute('data-pmk-script-type', attrValue);
                else el.setAttribute(attrName, attrValue);
            }
            if (!el.getAttribute('src')) el.textContent = scripts[j].text;
            node.appendChild(el);
        }
        return node;
    }

    window.PMKEscape = {
        escapeHtml: escapeHtml,
        escapeHTML: escapeHTML,
        setText: setText,
        setHTML: setHTML
    };
    window.escapeHTML = escapeHTML;
    window.escapeHtml = window.escapeHtml || escapeHtml;
    window.pmkSetHTML = setHTML;
})(window);
