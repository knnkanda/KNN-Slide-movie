/**
 * Service Worker: Cross-Origin Isolation Headers
 *
 * 【なぜ必要？】
 * FFmpeg.wasm は SharedArrayBuffer という機能を使います。
 * セキュリティのため、ブラウザはこの機能を使うページに
 * 特別なHTTPヘッダー（COOP/COEP）を要求します。
 * GitHub Pages はカスタムヘッダーを設定できないため、
 * このService Workerがヘッダーを付け加える役割を担います。
 */

// インストール時：すぐに有効化
self.addEventListener('install', () => {
    self.skipWaiting();
});

// 有効化時：すぐにページをコントロール下に置く
self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

// すべてのfetchリクエストに COOP/COEP ヘッダーを追加
self.addEventListener('fetch', (event) => {
    // GET リクエストのみ処理
    if (event.request.method !== 'GET') return;
    // http/https のリクエストのみ
    if (!event.request.url.startsWith('http')) return;

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // レスポンスヘッダーをコピーして COOP/COEP を追加
                const headers = new Headers(response.headers);
                headers.set('Cross-Origin-Opener-Policy', 'same-origin');
                headers.set('Cross-Origin-Embedder-Policy', 'require-corp');

                return new Response(response.body, {
                    status: response.status,
                    statusText: response.statusText,
                    headers: headers,
                });
            })
            .catch(() => {
                // フォールバック：通常のfetch
                return fetch(event.request);
            })
    );
});
