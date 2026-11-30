interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  API_ORIGIN: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const requestUrl = new URL(request.url);

    if (requestUrl.pathname === '/api' || requestUrl.pathname.startsWith('/api/')) {
      const apiOrigin = env.API_ORIGIN?.trim();
      if (!apiOrigin) {
        return Response.json({ error: 'La API no está configurada en Cloudflare.' }, { status: 503 });
      }

      const upstreamUrl = new URL(`${requestUrl.pathname}${requestUrl.search}`, apiOrigin);
      try {
        return await fetch(new Request(upstreamUrl, request));
      } catch {
        return Response.json({ error: 'No fue posible conectar con la API en Render.' }, { status: 502 });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
