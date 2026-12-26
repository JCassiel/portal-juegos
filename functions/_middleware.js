/**
 * Cloudflare Pages Middleware para portal-juegos.
 * - duelo.cassielrom.com -> sirve los archivos desde /duelo/
 * - juegos.cassielrom.com -> pasa directo al portal en /
 */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname.toLowerCase();

  if (host === 'duelo.cassielrom.com' || host === 'www.duelo.cassielrom.com') {
    const rewritten = new URL(url.toString());
    if (rewritten.pathname === '/' || rewritten.pathname === '') {
      rewritten.pathname = '/duelo/index.html';
    } else if (!rewritten.pathname.startsWith('/duelo/')) {
      rewritten.pathname = '/duelo' + (rewritten.pathname.startsWith('/') ? '' : '/') + rewritten.pathname;
    }

    const req = new Request(rewritten.toString(), context.request);
    if (context.env && context.env.ASSETS && typeof context.env.ASSETS.fetch === 'function') {
      const res = await context.env.ASSETS.fetch(req);
      // Si el archivo tiene extensión y no se encontró, devolver 404 tal cual.
      if (res.status !== 404) return res;
      if (!/\.[a-z0-9]+$/i.test(rewritten.pathname)) {
        const fallback = new URL(url.toString());
        fallback.pathname = '/duelo/index.html';
        return context.env.ASSETS.fetch(new Request(fallback.toString(), context.request));
      }
      return res;
    }
    return context.next(req);
  }

  return context.next();
}
