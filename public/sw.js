self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate" || event.request.method !== "GET") return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RewindDays · Offline</title>
    <style>body{background:#11100e;color:#f7f0e5;font:1rem system-ui;margin:12vh 8vw}a{color:#ff917f}</style>
    <main><h1>RewindDays is offline</h1><p>Reconnect to browse films.</p><a href="">Try again</a></main></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" }, status: 503 }
  )));
});
