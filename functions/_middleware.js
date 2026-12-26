/**
 * Cloudflare Pages Middleware para portal-juegos.
 * - /api/* -> pasa directo a Pages Functions sin reescribir.
 * - duelo.cassielrom.com -> sirve los archivos desde /duelo/ sin 308 en '/'.
 * - juegos.cassielrom.com -> pasa directo al portal en /.
 */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname.toLowerCase();

  // Las rutas de API siempre deben ir a Pages Functions.
  if (url.pathname.startsWith('/api/')) {
    return context.next();
  }

  if (host === 'duelo.cassielrom.com' || host === 'www.duelo.cassielrom.com') {
    const rewritten = new URL(url.toString());
    if (rewritten.pathname === '/' || rewritten.pathname === '') {
      // Usar barra final (/duelo/) en vez de /duelo/index.html para evitar 308 en Cloudflare Pages.
      rewritten.pathname = '/duelo/';
    } else if (!rewritten.pathname.startsWith('/duelo/')) {
      rewritten.pathname = '/duelo' + (rewritten.pathname.startsWith('/') ? '' : '/') + rewritten.pathname;
    }

    const req = new Request(rewritten.toString(), context.request);
    if (context.env && context.env.ASSETS && typeof context.env.ASSETS.fetch === 'function') {
      const res = await context.env.ASSETS.fetch(req);
      if (res.status !== 404) return res;
      if (!/\.[a-z0-9]+$/i.test(rewritten.pathname)) {
        const fallback = new URL(url.toString());
        fallback.pathname = '/duelo/';
        return context.env.ASSETS.fetch(new Request(fallback.toString(), context.request));
      }
      return res;
    }
    return context.next(req);
  }

  return context.next();
}
