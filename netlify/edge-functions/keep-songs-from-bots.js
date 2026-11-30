// Grace's songs are for people playing her games and listening on Zeeb Tunes,
// not for scrapers or AI training. This runs on Netlify's edge for audio files
// only (see `config` below), before the file is sent: a request that names
// itself as a crawler, an AI bot, or a plain download tool gets a 403 instead
// of the song. Browsers are never matched, so the games play as usual.
//
// It only stops honest bots and lazy scripts; anything can pretend to be a
// browser. The copyright notice inside each file, the tdm-reservation and
// noai headers (netlify.toml), and robots.txt say the same thing in writing.

const BOTS = new RegExp([
  // AI crawlers and AI fetchers
  'GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'Claude-Web', 'anthropic-ai',
  'CCBot', 'Google-Extended', 'GoogleOther', 'Google-CloudVertexBot', 'Applebot-Extended', 'Bytespider', 'PerplexityBot',
  'Perplexity-User', 'Amazonbot', 'meta-externalagent', 'meta-externalfetcher', 'FacebookBot', 'Diffbot', 'cohere-ai',
  'cohere-training-data-crawler', 'YouBot', 'AI2Bot', 'Ai2Bot-Dolma', 'ImagesiftBot', 'Omgilibot', 'Omgili', 'Timpibot',
  'PetalBot', 'DuckAssistBot', 'MistralAI-User', 'Kangaroo Bot', 'Brightbot', 'img2dataset', 'TikTokSpider',
  // Search and SEO crawlers (robots.txt already asks all of these to stay out)
  'Googlebot', 'bingbot', 'Slurp', 'DuckDuckBot', 'Baiduspider', 'YandexBot', 'Sogou', 'Exabot', 'facebot', 'ia_archiver',
  'archive\.org_bot', 'AhrefsBot', 'MJ12bot', 'SemrushBot', 'DotBot', 'rogerbot', 'Applebot',
  // Download tools and scripting libraries
  'curl/', 'Wget', 'python-requests', 'python-urllib', 'aiohttp', 'httpx', 'Scrapy', 'Go-http-client', 'okhttp',
  'node-fetch', 'axios', 'libwww-perl', 'yt-dlp', 'youtube-dl', 'HeadlessChrome', 'PhantomJS',
].join('|'), 'i');

export default async (request, context) => {
  const agent = request.headers.get('user-agent') || '';
  if (!agent || BOTS.test(agent)) {
    return new Response('Not available.', {
      status: 403,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'tdm-reservation': '1', 'x-robots-tag': 'noindex, noai, noimageai' },
    });
  }
  return context.next();
};

export const config = {
  path: ['/*.m4a', '/*.mp3', '/*.wav'],
};
