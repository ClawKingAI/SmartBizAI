import axios from 'axios';
import { ScrapedContent } from '../types';

const MAX_CONTENT_LENGTH = 15000;

const CORS_PROXIES = [
  {
    url: 'https://api.allorigins.win/get?url=',
    headers: {
      'Accept': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  },
  {
    url: 'https://corsproxy.io/?',
    headers: {
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  },
  {
    url: 'https://proxy.cors.sh/',
    headers: {
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  }
];

const log = {
  info: (message: string, data?: unknown) => {
    console.log(`[SCRAPER INFO] ${message}`, data || '');
  },
  warn: (message: string, data?: unknown) => {
    console.warn(`[SCRAPER WARN] ${message}`, data || '');
  },
  error: (message: string, error?: unknown) => {
    console.error(`[SCRAPER ERROR] ${message}`, error || '');
  },
  success: (message: string, data?: unknown) => {
    console.log(`[SCRAPER SUCCESS] ${message}`, data || '');
  }
};

const tryFetchWithProxy = async (url: string, proxyIndex: number = 0): Promise<string> => {
  if (proxyIndex >= CORS_PROXIES.length) {
    throw new Error('All CORS proxies failed');
  }

  const proxy = CORS_PROXIES[proxyIndex];
  let proxyUrl: string;

  if (proxy.url.includes('allorigins.win')) {
    proxyUrl = `${proxy.url}${encodeURIComponent(url)}`;
  } else {
    proxyUrl = `${proxy.url}${url}`;
  }

  log.info(`Trying proxy ${proxyIndex + 1}/${CORS_PROXIES.length}: ${proxy.url}`);

  try {
    const response = await axios.get(proxyUrl, {
      timeout: 15000,
      headers: proxy.headers,
      validateStatus: (status) => status < 500
    });

    log.info(`Proxy ${proxyIndex + 1} response status: ${response.status} for: ${url}`);

    let html = '';
    if (response.data) {
      if (typeof response.data === 'string') {
        html = response.data;
      } else if (response.data.contents) {
        html = response.data.contents;
      } else if (response.data.data) {
        html = response.data.data;
      } else {
        html = JSON.stringify(response.data);
      }
    }

    if (!html || html.length < 50) {
      throw new Error('Response too short or empty');
    }

    log.success(`Proxy ${proxyIndex + 1} successful for: ${url} (${html.length} chars)`);
    return html;

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    log.warn(`Proxy ${proxyIndex + 1} failed for ${url}: ${errorMsg}`);
    return tryFetchWithProxy(url, proxyIndex + 1);
  }
};

const tryDirectFetch = async (url: string): Promise<string> => {
  try {
    log.info(`Attempting direct fetch for: ${url}`);

    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      headers: {
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    log.success(`Direct fetch successful for: ${url} (${html.length} chars)`);
    return html;

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    log.warn(`Direct fetch failed for ${url}: ${errorMsg}`);
    throw error;
  }
};

const parseHtml = (html: string): Document => {
  const parser = new DOMParser();
  return parser.parseFromString(html, 'text/html');
};

const removeUnwantedElements = (doc: Document): void => {
  const unwantedSelectors = [
    'script', 'style', 'nav', 'footer', 'header', '.nav', '.navigation',
    '.menu', '.sidebar', '.ads', '.advertisement', '.cookie', '.popup', '.modal', 'noscript'
  ];
  unwantedSelectors.forEach(selector => {
    doc.querySelectorAll(selector).forEach(el => el.remove());
  });
};

const extractBusinessInfo = (doc: Document, url: string): {
  products: string[];
  services: string[];
  pricing: string[];
  bookingLinks: string[];
  calendarLinks: string[];
} => {
  const businessInfo = {
    products: [] as string[],
    services: [] as string[],
    pricing: [] as string[],
    bookingLinks: [] as string[],
    calendarLinks: [] as string[]
  };

  const bookingSelectors = [
    'a[href*="calendly"]', 'a[href*="acuity"]', 'a[href*="booking"]',
    'a[href*="schedule"]', 'a[href*="appointment"]', 'a[href*="book"]', 'a[href*="calendar"]'
  ];

  bookingSelectors.forEach(selector => {
    doc.querySelectorAll(selector).forEach(el => {
      const href = el.getAttribute('href');
      if (href && (href.includes('calendly') || href.includes('acuity') || href.includes('booking') || href.includes('schedule'))) {
        if (href.startsWith('http')) {
          businessInfo.calendarLinks.push(href);
        } else if (href.startsWith('/')) {
          try {
            const baseUrl = new URL(url).origin;
            businessInfo.calendarLinks.push(baseUrl + href);
          } catch {
            // Invalid URL, skip
          }
        }
      }
    });
  });

  const productServiceSelectors = [
    '.product', '.service', '.offering', '.price-card', '.pricing-card',
    '.plan', '.package', '.bundle', '.menu-item', '.service-item', '.product-item'
  ];

  productServiceSelectors.forEach(selector => {
    doc.querySelectorAll(selector).forEach(el => {
      const titleEl = el.querySelector('h1, h2, h3, h4, .title, .name');
      const descEl = el.querySelector('p, .description, .desc');
      const priceEl = el.querySelector('.price, .cost, .fee, [class*="price"], [class*="cost"]');

      const title = titleEl?.textContent?.trim() || '';
      const description = descEl?.textContent?.trim() || '';
      const price = priceEl?.textContent?.trim() || '';

      if (title && title.length > 3 && title.length < 100) {
        let item = title;
        if (description && description.length > 10 && description.length < 200) {
          item += `: ${description}`;
        }
        if (price && price.match(/[\$£€¥₹]\s*\d+|^\d+\s*[\$£€¥₹]|\d+\.\d{2}/)) {
          item += ` (${price})`;
          businessInfo.pricing.push(item);
        } else {
          const context = el.textContent?.toLowerCase() || '';
          if (context.includes('service') || context.includes('consultation') ||
              context.includes('support') || context.includes('maintenance')) {
            businessInfo.services.push(item);
          } else {
            businessInfo.products.push(item);
          }
        }
      }
    });
  });

  doc.querySelectorAll('table, .pricing-table, .price-list, ul, ol').forEach(el => {
    const tableText = el.textContent || '';

    if (tableText.match(/[\$£€¥₹]\s*\d+|\d+\s*[\$£€¥₹]|\d+\.\d{2}/g)) {
      el.querySelectorAll('tr, li').forEach(row => {
        const rowText = row.textContent?.trim() || '';
        const priceMatch = rowText.match(/(.*?)([\$£€¥₹]\s*\d+(?:\.\d{2})?|\d+\s*[\$£€¥₹])/);

        if (priceMatch && priceMatch[1] && priceMatch[2]) {
          const service = priceMatch[1].trim().replace(/[:\-–—]/g, '').trim();
          const matchedPrice = priceMatch[2].trim();
          if (service.length > 3 && service.length < 100) {
            businessInfo.pricing.push(`${service} (${matchedPrice})`);
          }
        }
      });
    }
  });

  doc.querySelectorAll('form').forEach(form => {
    const formText = form.textContent?.toLowerCase() || '';
    const action = form.getAttribute('action') || '';

    if (formText.includes('book') || formText.includes('schedule') ||
        formText.includes('appointment') || formText.includes('consultation')) {
      if (action) {
        if (action.startsWith('http')) {
          businessInfo.bookingLinks.push(action);
        } else if (action.startsWith('/')) {
          try {
            const baseUrl = new URL(url).origin;
            businessInfo.bookingLinks.push(baseUrl + action);
          } catch {
            // Invalid URL, skip
          }
        }
      }
    }
  });

  businessInfo.products = [...new Set(businessInfo.products)].slice(0, 10);
  businessInfo.services = [...new Set(businessInfo.services)].slice(0, 10);
  businessInfo.pricing = [...new Set(businessInfo.pricing)].slice(0, 15);
  businessInfo.bookingLinks = [...new Set(businessInfo.bookingLinks)].slice(0, 5);
  businessInfo.calendarLinks = [...new Set(businessInfo.calendarLinks)].slice(0, 5);

  return businessInfo;
};

const extractContentFromHtml = (html: string, url: string): string => {
  try {
    log.info(`Parsing HTML content for: ${url} (${html.length} characters)`);

    const doc = parseHtml(html);
    removeUnwantedElements(doc);

    const extractedContent: string[] = [];

    const title = doc.querySelector('title')?.textContent?.trim();
    if (title) {
      extractedContent.push(`TITLE: ${title}`);
    }

    const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content');
    if (metaDesc) {
      extractedContent.push(`DESCRIPTION: ${metaDesc}`);
    }

    const headings: string[] = [];
    doc.querySelectorAll('h1, h2, h3').forEach(el => {
      const heading = el.textContent?.trim();
      if (heading && heading.length > 3 && heading.length < 200) {
        headings.push(heading);
      }
    });
    if (headings.length > 0) {
      extractedContent.push(`HEADINGS: ${headings.slice(0, 10).join(' | ')}`);
    }

    const businessInfo = extractBusinessInfo(doc, url);

    if (businessInfo.products.length > 0) {
      extractedContent.push(`PRODUCTS: ${businessInfo.products.join(' | ')}`);
    }

    if (businessInfo.services.length > 0) {
      extractedContent.push(`SERVICES: ${businessInfo.services.join(' | ')}`);
    }

    if (businessInfo.pricing.length > 0) {
      extractedContent.push(`PRICING: ${businessInfo.pricing.join(' | ')}`);
    }

    if (businessInfo.calendarLinks.length > 0) {
      extractedContent.push(`BOOKING_LINKS: ${businessInfo.calendarLinks.join(' | ')}`);
    }

    if (businessInfo.bookingLinks.length > 0) {
      extractedContent.push(`CONTACT_FORMS: ${businessInfo.bookingLinks.join(' | ')}`);
    }

    let mainContent = '';
    const contentSelectors = [
      'main', '[role="main"]', '.main-content', '.content', '.post-content',
      '.entry-content', 'article', '.article-body', '.page-content', '.container', 'body'
    ];

    for (const selector of contentSelectors) {
      const element = doc.querySelector(selector);
      if (element) {
        const text = element.textContent?.trim() || '';
        if (text.length > 200) {
          mainContent = text;
          log.info(`Found content using selector "${selector}": ${text.length} characters`);
          break;
        }
      }
    }

    const contactInfo: string[] = [];

    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const emails = mainContent.match(emailRegex);
    if (emails && emails.length > 0) {
      contactInfo.push(`EMAILS: ${[...new Set(emails)].slice(0, 5).join(', ')}`);
    }

    const phoneRegex = /(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g;
    const phones = mainContent.match(phoneRegex);
    if (phones && phones.length > 0) {
      contactInfo.push(`PHONES: ${[...new Set(phones)].slice(0, 3).join(', ')}`);
    }

    const keyContent: string[] = [];
    doc.querySelectorAll('p, li').forEach(el => {
      const text = el.textContent?.trim() || '';
      if (text.length > 50 && text.length < 500) {
        keyContent.push(text);
      }
    });

    if (mainContent) {
      mainContent = mainContent
        .replace(/\s+/g, ' ')
        .replace(/\n\s*\n/g, '\n')
        .trim();
    }

    let finalContent = extractedContent.join('\n\n');

    if (contactInfo.length > 0) {
      finalContent += '\n\nCONTACT INFORMATION:\n' + contactInfo.join('\n');
    }

    if (mainContent) {
      const remainingSpace = MAX_CONTENT_LENGTH - finalContent.length;
      if (remainingSpace > 500) {
        finalContent += '\n\nMAIN CONTENT:\n' + mainContent.substring(0, remainingSpace - 100);
      }
    }

    if (keyContent.length > 0 && finalContent.length < MAX_CONTENT_LENGTH) {
      const remainingSpace = MAX_CONTENT_LENGTH - finalContent.length;
      const keyText = keyContent.slice(0, 20).join('\n\n');
      if (keyText.length < remainingSpace) {
        finalContent += '\n\nKEY INFORMATION:\n' + keyText;
      }
    }

    if (finalContent.length > MAX_CONTENT_LENGTH) {
      finalContent = finalContent.substring(0, MAX_CONTENT_LENGTH) + '...';
      log.info(`Content truncated to ${MAX_CONTENT_LENGTH} characters`);
    }

    return finalContent;

  } catch (error) {
    log.error(`Error parsing HTML for ${url}:`, error);
    return '';
  }
};

export const extractFormData = (scrapedContent: string): {
  offers: string;
  calendarLink: string;
} => {
  const result = {
    offers: '',
    calendarLink: ''
  };

  if (!scrapedContent || scrapedContent.length < 100) {
    return result;
  }

  const lines = scrapedContent.split('\n');
  const offers: string[] = [];
  let calendarLink = '';

  lines.forEach(line => {
    const trimmedLine = line.trim();

    if (trimmedLine.startsWith('PRODUCTS: ') ||
        trimmedLine.startsWith('SERVICES: ') ||
        trimmedLine.startsWith('PRICING: ')) {
      const items = trimmedLine.split(': ')[1];
      if (items) {
        const itemList = items.split(' | ').filter(item => item.trim().length > 0);
        offers.push(...itemList);
      }
    }

    if (trimmedLine.startsWith('BOOKING_LINKS: ')) {
      const links = trimmedLine.split(': ')[1];
      if (links) {
        const linkList = links.split(' | ').filter(link => link.trim().length > 0);
        const calendlyLink = linkList.find(link => link.includes('calendly'));
        const acuityLink = linkList.find(link => link.includes('acuity'));
        const bookingLink = linkList.find(link => link.includes('booking') || link.includes('schedule'));

        calendarLink = calendlyLink || acuityLink || bookingLink || linkList[0] || '';
      }
    }
  });

  if (offers.length > 0) {
    const uniqueOffers = [...new Set(offers)].slice(0, 10);
    result.offers = uniqueOffers.join('\n');
  }

  result.calendarLink = calendarLink;

  return result;
};

export const scrapeWebsites = async (urls: string[]): Promise<string> => {
  log.info(`Starting enhanced scraping process for ${urls.length} URLs`);
  log.info('URLs to scrape:', urls);

  const scrapedData: ScrapedContent[] = [];
  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];

    if (!url || !url.trim()) {
      log.warn(`Skipping empty URL at index ${i}`);
      continue;
    }

    try {
      log.info(`[${i + 1}/${urls.length}] Starting to scrape: ${url}`);

      try {
        new URL(url);
        log.info(`URL validation passed for: ${url}`);
      } catch {
        throw new Error(`Invalid URL format: ${url}`);
      }

      const startTime = Date.now();
      let html = '';

      try {
        html = await tryFetchWithProxy(url);
      } catch (proxyError) {
        log.warn(`All proxies failed for ${url}, trying direct fetch...`);
        try {
          html = await tryDirectFetch(url);
        } catch {
          throw new Error(`All fetch methods failed: ${proxyError instanceof Error ? proxyError.message : 'Unknown proxy error'}`);
        }
      }

      const requestTime = Date.now() - startTime;
      log.info(`Request completed in ${requestTime}ms for: ${url}`);

      const content = extractContentFromHtml(html, url);

      if (!content || content.length === 0) {
        log.warn(`No text content found after parsing HTML for: ${url}`);
        scrapedData.push({
          url,
          content: 'No content found',
          error: 'No text content extracted from HTML'
        });
        errorCount++;
      } else {
        log.success(`Successfully extracted ${content.length} characters from: ${url}`);
        scrapedData.push({
          url,
          content: content
        });
        successCount++;
      }

    } catch (error) {
      errorCount++;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      log.error(`Failed to scrape ${url}:`, {
        message: errorMessage,
        name: error instanceof Error ? error.name : 'UnknownError'
      });

      scrapedData.push({
        url,
        content: '',
        error: errorMessage
      });
    }
  }

  log.info(`Scraping completed. Success: ${successCount}, Errors: ${errorCount}`);

  const successfulScrapes = scrapedData.filter(data => data.content && !data.error);
  const failedScrapes = scrapedData.filter(data => data.error);

  log.info(`Successful scrapes: ${successfulScrapes.length}`);
  if (failedScrapes.length > 0) {
    log.warn(`Failed scrapes: ${failedScrapes.length}`);
    failedScrapes.forEach(failed => {
      log.warn(`- ${failed.url}: ${failed.error}`);
    });
  }

  if (successfulScrapes.length === 0) {
    log.warn('No content was successfully scraped. Providing enhanced fallback content.');

    const fallbackContent = `
WEBSITE ANALYSIS ATTEMPTED:
${urls.map((url, index) => `${index + 1}. ${url}`).join('\n')}

TECHNICAL NOTE: Content extraction encountered CORS restrictions, which is common with modern websites that implement strict security policies.

ENHANCED AI ASSISTANT CONFIGURATION:
Based on the provided URLs, your AI assistant will be configured to:

1. REPRESENT YOUR BRAND: Act as an official representative of your organization
2. HANDLE INQUIRIES: Respond to questions about your services, products, and policies
3. PROVIDE GUIDANCE: Offer helpful information and direct users to appropriate resources
4. CAPTURE LEADS: Engage potential customers and gather contact information when appropriate
5. MAINTAIN PROFESSIONALISM: Uphold your brand standards in all interactions

RECOMMENDED MANUAL ENHANCEMENT:
To maximize your AI assistant's effectiveness, consider providing:

COMPANY OVERVIEW:
- Mission statement and core values
- Primary services or products offered
- Target audience and customer demographics
- Unique selling propositions

OPERATIONAL DETAILS:
- Business hours and availability
- Service areas or delivery zones
- Pricing structures (if applicable)
- Booking or purchasing processes

CONTACT INFORMATION:
- Phone numbers and email addresses
- Physical locations and addresses
- Preferred communication channels
- Emergency or urgent contact procedures

FREQUENTLY ASKED QUESTIONS:
- Common customer inquiries and responses
- Policy information (returns, warranties, etc.)
- Troubleshooting guides
- Support escalation procedures

This comprehensive approach will ensure your AI assistant provides accurate, helpful, and brand-consistent responses to all user interactions.
    `.trim();

    return fallbackContent;
  }

  let combinedContent = `COMPREHENSIVE WEBSITE CONTENT ANALYSIS:\n\n`;

  successfulScrapes.forEach((data, index) => {
    log.info(`Including enhanced content from ${data.url} (${data.content.length} chars)`);
    combinedContent += `=== SOURCE ${index + 1}: ${data.url} ===\n`;
    combinedContent += `${data.content}\n\n`;
  });

  if (failedScrapes.length > 0) {
    combinedContent += `\nCONTENT EXTRACTION NOTES:\n`;
    combinedContent += `Successfully analyzed: ${successfulScrapes.length} URL(s)\n`;
    combinedContent += `Unable to access: ${failedScrapes.length} URL(s) due to technical restrictions\n\n`;
    combinedContent += failedScrapes.map(failed => `- ${failed.url}: ${failed.error}`).join('\n');
    combinedContent += '\n\nThe AI assistant has been configured with all available content and will provide comprehensive assistance based on the successfully extracted information.\n';
  }

  log.success(`Enhanced scraping process completed successfully!`);
  log.success(`Final combined content: ${combinedContent.length} characters`);

  return combinedContent;
};
