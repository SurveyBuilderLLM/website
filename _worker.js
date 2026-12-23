export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === 'www.aayvu.io') {
      url.hostname = 'aayvu.io';
      return Response.redirect(url.toString(), 308);
    }

    if ((request.method === 'GET' || request.method === 'HEAD') && url.pathname.startsWith('/f/')) {
      url.hostname = 'surveys.cv';
      return Response.redirect(url.toString(), 308);
    }

    return env.ASSETS.fetch(request);
  },
};
