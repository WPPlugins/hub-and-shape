'use strict';
(() => {
    const input = document.getElementById('bfbh-share-url'), button = document.getElementById('bfbh-copy-url'), status = document.getElementById('bfbh-copy-result'), qr = document.getElementById('bfbh-admin-qr');
    if (!input || !button || !status)
        return;
    if (qr && window.bfbhQR) {
        try {
            window.bfbhQR(qr, input.value + '#installer');
        }
        catch {
            qr.hidden = true;
        }
    }
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(input.value);
            status.textContent = 'Lenken er kopiert.';
        }
        catch {
            input.focus();
            input.select();
            status.textContent = 'Lenken er markert. Kopier med tastaturet.';
        }
    });
})();
