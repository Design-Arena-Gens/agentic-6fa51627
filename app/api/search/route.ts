import { NextRequest } from 'next/server';
import { z } from 'zod';
import * as cheerio from 'cheerio';
import { COURTS, getCourtsByCategories } from '@/lib/courts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BodySchema = z.object({
  query: z.string().min(2),
  categories: z.array(z.enum(['STF','STJ','TST','TRFs','TRTs','TJs'])).default(['STF','STJ','TST','TRFs','TRTs','TJs']),
  type: z.enum(['jurisprudencia','temas','decisoes_vinculantes']).default('jurisprudencia'),
  maxPerCourt: z.number().int().min(1).max(10).default(3),
});

function buildQuery(base: string, type: 'jurisprudencia'|'temas'|'decisoes_vinculantes'): string {
  const terms: string[] = [base];
  if (type === 'jurisprudencia') {
    terms.push('jurisprud?ncia OR ac?rd?o');
  } else if (type === 'temas') {
    terms.push('tema');
  } else {
    terms.push('"s?mula vinculante" OR "repercuss?o geral" OR "tema de repercuss?o geral" OR "recurso repetitivo"');
  }
  return terms.join(' ');
}

function ddgUrlForSite(site: string, q: string): string {
  const full = `site:${site} ${q}`;
  const params = new URLSearchParams({ q: full, kl: 'br-pt' });
  return `https://duckduckgo.com/html/?${params.toString()}`;
}

function decodeUddg(href: string): string {
  try {
    const u = new URL(href, 'https://duckduckgo.com');
    const uddg = u.searchParams.get('uddg');
    if (uddg) return decodeURIComponent(uddg);
  } catch {}
  return href;
}

async function fetchSite(site: string, q: string, max: number) {
  const url = ddgUrlForSite(site, q);
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      'Accept-Language': 'pt-BR,pt;q=0.9',
    },
    cache: 'no-store',
  });
  const html = await res.text();
  const $ = cheerio.load(html);
  const results: { title: string; url: string; snippet: string }[] = [];
  // DuckDuckGo HTML results structure
  $('div.result').each((_, el) => {
    if (results.length >= max) return false;
    const a = $(el).find('a.result__a');
    const href = a.attr('href') || '';
    const title = a.text().trim();
    const snippet = $(el).find('.result__snippet').text().trim();
    if (href && title) {
      const finalUrl = decodeUddg(href.startsWith('/l/?') ? href : `https://duckduckgo.com${href}`);
      results.push({ title, url: finalUrl, snippet });
    }
  });
  return results;
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const { query, categories, type, maxPerCourt } = BodySchema.parse(json);
    const q = buildQuery(query, type);

    const courts = getCourtsByCategories(categories as any);

    const promises = courts.map(async (court) => {
      const results = await fetchSite(court.site, q, maxPerCourt);
      return { court, results };
    });

    const settled = await Promise.allSettled(promises);
    const groups = settled.map((s, idx) => {
      const court = courts[idx];
      if (s.status === 'fulfilled') {
        return {
          courtId: court.id,
          courtName: court.name,
          category: court.category,
          site: court.site,
          results: s.value.results,
        };
      }
      return {
        courtId: court.id,
        courtName: court.name,
        category: court.category,
        site: court.site,
        results: [],
      };
    });

    return new Response(JSON.stringify({ groups }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Invalid request' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
}
