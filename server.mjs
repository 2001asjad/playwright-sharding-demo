import http from 'node:http';
// /work/<ms> renders "Done" after <ms> milliseconds, standing in for app work of a known length.
http.createServer((req, res) => {
  const ms = Number((req.url.match(/^\/work\/(\d+)/) || [])[1] || 0);
  res.setHeader('content-type', 'text/html');
  res.end(`<!doctype html><html><body><script>setTimeout(() => document.body.insertAdjacentHTML('beforeend', '<p id="status">Done</p>'), ${ms});</script></body></html>`);
}).listen(4174);
