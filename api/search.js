import axios from 'axios';
import * as cheerio from 'cheerio';
import { aiChat } from './inixa-ai.js';

// ============================================
// LOADTH — Hybrid Search Engine (Serverless)
// Stage 1: Scraper (Cheerio)
// Stage 2: Brain (Gemini 2.0 Flash)
// Stage 3: Data Integrity & Formatting
// ============================================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Common headers to mimic a real browser
const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  'Accept-Language': 'en-IN,en;q=0.9',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Encoding': 'gzip, deflate, br',
  'Connection': 'keep-alive',
  'Cache-Control': 'no-cache',
};

// ─── Stage 1: Amazon Scraper ───
async function scrapeAmazon(query) {
  const searchUrl = `https://www.amazon.in/s?k=${encodeURIComponent(query)}`;

  try {
    const { data: html } = await axios.get(searchUrl, {
      headers: {
        ...BROWSER_HEADERS,
        'Referer': 'https://www.amazon.in/',
      },
      timeout: 12000,
    });

    const $ = cheerio.load(html);
    const products = [];

    $('[data-component-type="s-search-result"]').each((i, el) => {
      if (i >= 12) return false; // Limit to 12 results

      const $el = $(el);

      // Title
      const title = $el.find('h2 a span').text().trim() ||
                     $el.find('.a-text-normal').first().text().trim();

      // Price
      const priceWhole = $el.find('.a-price .a-price-whole').first().text().trim().replace(/,/g, '');
      const priceFraction = $el.find('.a-price .a-price-fraction').first().text().trim();
      const price = priceWhole ? `₹${priceWhole}${priceFraction ? '.' + priceFraction : ''}` : null;

      // Original price
      const originalPriceText = $el.find('.a-price.a-text-price .a-offscreen').first().text().trim();
      const originalPrice = originalPriceText || null;

      // Rating
      const ratingText = $el.find('.a-icon-alt').first().text().trim();
      const rating = ratingText ? parseFloat(ratingText) : null;

      // Review count
      const reviewCount = $el.find('.a-size-base.s-underline-text').first().text().trim() ||
                           $el.find('[aria-label*="stars"] + span').text().trim();

      // Image
      const image = $el.find('.s-image').attr('src') || null;

      // Link
      const linkHref = $el.find('h2 a').attr('href') || $el.find('a.a-link-normal').attr('href') || $el.find('a').attr('href') || '';
      const link = linkHref ? `https://www.amazon.in${linkHref}` : null;

      if (title && (price || link)) {
        products.push({
          title,
          price,
          originalPrice,
          rating,
          reviewCount: reviewCount || null,
          image,
          link,
          source: 'Amazon',
        });
      }
    });

    return products;
  } catch (err) {
    console.error('Amazon scrape error:', err.message);
    return [];
  }
}

// ─── Stage 1: Flipkart Scraper ───
async function scrapeFlipkart(query) {
  const searchUrl = `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`;

  try {
    const { data: html } = await axios.get(searchUrl, {
      headers: {
        ...BROWSER_HEADERS,
        'Referer': 'https://www.flipkart.com/',
      },
      timeout: 12000,
    });

    const $ = cheerio.load(html);
    const products = [];

    // Flipkart uses various container patterns
    const selectors = [
      '._1AtVbE ._13oc-S',  // Grid products
      '[data-id]',           // Items with data-id  
      '._1xHGtK._373qXS',   // List products
      '._2kHMtA',            // Another pattern
      '.slAVV4',             // Newer pattern
      '._1sdMkc',            // Another newer pattern
    ];

    // Try multiple selector strategies
    let $items = $([]);
    for (const sel of selectors) {
      $items = $(sel);
      if ($items.length > 2) break;
    }

    // If specific selectors fail, use a broader approach
    if ($items.length < 2) {
      // Look for product cards by finding price + title combinations
      $items = $('a[href*="/p/"]').closest('[class]').filter(function() {
        return $(this).find('img').length > 0;
      });
    }

    $items.each((i, el) => {
      if (i >= 12) return false;

      const $el = $(el);

      // Title - multiple selector strategies
      const title = $el.find('._4rR01T').text().trim() ||
                     $el.find('.s1Q9rs').text().trim() ||
                     $el.find('.IRpwTa').text().trim() ||
                     $el.find('a[title]').attr('title') ||
                     $el.find('a').first().attr('title') ||
                     $el.find('[class*="title"], [class*="Title"]').first().text().trim() ||
                     '';

      // Price
      const priceText = $el.find('._30jeq3').first().text().trim() ||
                         $el.find('._1_WHN1').first().text().trim() ||
                         $el.find('[class*="price"]').first().text().trim() ||
                         '';
      const price = priceText || null;

      // Original price
      const originalPrice = $el.find('._3I9_wc').text().trim() ||
                              $el.find('._27UcVY').text().trim() ||
                              null;

      // Discount
      const discount = $el.find('._3Ay6Sb').text().trim() ||
                        $el.find('[class*="discount"]').first().text().trim() ||
                        null;

      // Rating
      const ratingSpan = $el.find('._3LWZlK').first().text().trim() ||
                           $el.find('[class*="rating"]').first().text().trim() ||
                           '';
      const rating = ratingSpan ? parseFloat(ratingSpan) : null;

      // Review count
      const reviewCount = $el.find('._2_R_DZ span').first().text().trim() ||
                            $el.find('[class*="review"]').first().text().trim() ||
                            null;

      // Image
      const image = $el.find('img._396cs4').attr('src') ||
                     $el.find('img').first().attr('src') ||
                     null;

      // Link
      const linkHref = $el.find('a[href*="/p/"]').attr('href') ||
                        $el.find('a').first().attr('href') ||
                        '';
      const link = linkHref
        ? (linkHref.startsWith('http') ? linkHref : `https://www.flipkart.com${linkHref}`)
        : null;

      if (title && title.length > 3 && (price || link)) {
        products.push({
          title,
          price,
          originalPrice,
          discount,
          rating,
          reviewCount,
          image,
          link,
          source: 'Flipkart',
        });
      }
    });

    return products;
  } catch (err) {
    console.error('Flipkart scrape error:', err.message);
    return [];
  }
}

// ─── Stage 2: INIXA AI Analysis ───
async function analyzeWithAI(rawProducts, userQuery, isStrictMode) {

  const strictModeInstructions = isStrictMode
    ? `\n\n*** STRICT EXACT MATCH MODE ENABLED ***\nCRITICAL: You MUST filter out ANY product that does not 100% fulfill ALL the specific requirements mentioned in the user's prompt. If a product misses even ONE requirement, DISCARD IT entirely. Only return products that are an EXACT match for the requirements.`
    : `\n\nYour goal is to find the products that most closely match the user's intent.`;

  const strippedProducts = rawProducts.map((p, index) => ({
    id: index,
    title: p.title,
    price: p.price,
    originalPrice: p.originalPrice,
    discount: p.discount,
    rating: p.rating,
    reviewCount: p.reviewCount,
    source: p.source
  }));

  const prompt = `You are a smart product matching AI. Analyze the following scraped product data against the user's intent.

USER INTENT: "${userQuery}"${strictModeInstructions}

RAW SCRAPED DATA (${strippedProducts.length} products from Amazon & Flipkart):
${JSON.stringify(strippedProducts, null, 2)}

YOUR TASK:
1. Filter products and remove duplicates (keep the cheaper one).
2. Generate a "summary" text (2-3 sentences) explaining: Which platforms were searched (Amazon, Flipkart), what was requested, if it was found or NOT found, and a very short overview of the product details found.
3. For each remaining product, add an "aiNote" field with a brief 1-sentence insight on why it matches the query.
4. Sort by best "Value for Money" ratio.
5. Return ONLY a valid JSON object with the summary and top 10 products maximum.

REQUIRED OUTPUT FORMAT (strict JSON object, no markdown, no code blocks):
{
  "summary": "Detailed summary explaining the search process and findings...",
  "products": [
    {
      "id": 0,
      "title": "Product Name",
      "price": "₹XXXX",
      "originalPrice": "₹YYYY or null",
      "discount": "XX% off or null",
      "rating": 4.5,
      "reviewCount": "1,234 or null",
      "source": "Amazon or Flipkart",
      "aiNote": "Brief AI insight about this product"
    }
  ]
}

IMPORTANT: Return ONLY the JSON object. Keep the exact "id" from the raw data. No explanations, no markdown formatting, no code fences. Just the raw JSON object starting with { and ending with }.`;

  try {
    const messages = [{ role: 'user', content: prompt }];
    const responseText = await aiChat(messages);

    // Clean the response — remove markdown code fences if present
    let cleanJson = responseText
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim();

    // Extract JSON object from response
    const objStart = cleanJson.indexOf('{');
    const objEnd = cleanJson.lastIndexOf('}');

    if (objStart === -1 || objEnd === -1) {
      console.error('AI response not valid JSON:', responseText.substring(0, 200));
      // Return fallback
      return {
        summary: `Searched Amazon and Flipkart for "${userQuery}". Here are the best results found.`,
        products: strippedProducts.slice(0, 10).map((p, i) => ({
          ...p,
          aiNote: i === 0 ? 'Top result from search' : null,
        }))
      };
    }

    cleanJson = cleanJson.substring(objStart, objEnd + 1);
    const parsed = JSON.parse(cleanJson);

    if (!parsed.products || !Array.isArray(parsed.products)) {
      throw new Error('Response does not contain products array');
    }

    return parsed;
  } catch (err) {
    console.error('AI analysis error:', err.message);
    // Graceful fallback: return raw products sorted by rating
    return {
      summary: `Searched Amazon and Flipkart for "${userQuery}". Due to an AI issue, displaying top-rated results without AI filtering.`,
      products: strippedProducts
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 10)
        .map((p, i) => ({
          ...p,
          aiNote: i === 0 ? 'Highest rated from search results' : null,
        }))
    };
  }
}

// ─── Main Handler (Vercel Serverless Function) ───
export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { query, isStrictMode } = req.body || {};

  if (!query || typeof query !== 'string' || query.trim().length < 2) {
    return res.status(400).json({ error: 'Search query is required (min 2 characters)' });
  }

  const userQuery = query.trim();
  console.log(`\n🔍 Search: "${userQuery}"`);

  try {
    // Stage 1: Scrape both platforms in parallel
    console.log('📦 Stage 1: Scraping Amazon & Flipkart...');
    const [amazonProducts, flipkartProducts] = await Promise.all([
      scrapeAmazon(userQuery),
      scrapeFlipkart(userQuery),
    ]);

    console.log(`   Amazon: ${amazonProducts.length} products`);
    console.log(`   Flipkart: ${flipkartProducts.length} products`);

    const allProducts = [...amazonProducts, ...flipkartProducts];

    if (allProducts.length === 0) {
      return res.status(200).json({
        summary: `Searched Amazon and Flipkart for "${userQuery}" but could not find any products matching your query.`,
        products: [],
        meta: {
          query: userQuery,
          sources: { amazon: 0, flipkart: 0 },
          aiProcessed: false,
        },
      });
    }

    // Stage 2: AI Analysis
    console.log(`🧠 Stage 2: Analyzing with INIXA AI... (Strict Mode: ${!!isStrictMode})`);
    const analyzedResult = await analyzeWithAI(allProducts, userQuery, isStrictMode);
    console.log(`   AI returned: ${analyzedResult.products.length} curated products`);

    // Stage 3: Data Integrity — ensure source info is preserved by mapping back IDs
    const finalProducts = analyzedResult.products.map((p) => {
      const original = allProducts[p.id] || {};
      return {
        title: p.title || original.title || 'Unknown Product',
        price: p.price || original.price || 'N/A',
        originalPrice: p.originalPrice || original.originalPrice || null,
        discount: p.discount || original.discount || null,
        rating: typeof p.rating === 'number' ? p.rating : parseFloat(p.rating) || original.rating || null,
        reviewCount: p.reviewCount || original.reviewCount || null,
        image: original.image || null,
        link: original.link || null,
        source: p.source || original.source || 'Online Store',
        aiNote: p.aiNote || null,
      };
    });

    console.log(`✅ Returning ${finalProducts.length} products\n`);

    return res.status(200).json({
      summary: analyzedResult.summary || `Searched Amazon and Flipkart for "${userQuery}". Found ${finalProducts.length} results.`,
      products: finalProducts,
      meta: {
        query: userQuery,
        sources: {
          amazon: amazonProducts.length,
          flipkart: flipkartProducts.length,
        },
        aiProcessed: true,
        totalScraped: allProducts.length,
        totalReturned: finalProducts.length,
      },
    });
  } catch (err) {
    console.error('❌ Handler error:', err);
    return res.status(500).json({
      error: 'Search failed. Please try again.',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
}
