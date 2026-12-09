// noinspection SpellCheckingInspection

import OpenAI from 'openai';
import { z } from 'zod';
import { zodTextFormat } from 'openai/helpers/zod';
import type { ISuperElement } from '@ulixee/hero';
import Hero, { ConnectionToHeroCore } from '@ulixee/hero';
import { getHelsinkiWeekday } from '~~/shared/utils/date';

const OpeningHours = z.object({
  times: z.array(z.object({
    day: z.string().date().describe('ISO 8601 date string without time'),
    open: z.object({ hours: z.number(), minutes: z.number() }),
    close: z.object({ hours: z.number(), minutes: z.number() }),
  })),
});

/**
 * Detects non-normal opening hours for a restaurant by scraping its webpage
 * and extracting the lunchtimes with an LLM. Skips restaurants whose scraped
 * text yields nothing, and never throws for individual restaurants.
 */
export const updateOpeningHours = async (restaurant: Restaurant): Promise<void> => {
  const runtimeConfig = useRuntimeConfig();
  if (!process.env.OPENAI_API_KEY) {
    console.warn('OPENAI_API_KEY is not set, skipping opening hours update');
    return;
  }
  const client = new OpenAI();

  let text = '';
  switch (restaurant.provider) {
    case Provider.juvenes:
      text = await scrapeTextContent(restaurant.url, [
        'div.elementor-element:has(> div.elementor-element > div.elementor-element > div > div > div.aukiolot',
        'div.elementor-element:has(> div.elementor-element > div.elementor-element > div > div > div.aukiolot.poikkeus',
      ]);
      break;
    case Provider.uniresta:
      if (restaurant.url.includes('uniresta.fi'))
        text = await scrapeTextContent(restaurant.url, ['div.rivi.two-columns']);
      else if (restaurant.name === 'H2O Campus')
        // The footer lists several H2O restaurants with identical markup;
        // pick the block whose heading matches this restaurant instead of a
        // positional selector, which would break if the order changes.
        text = await scrapeFooterBlock(restaurant.url, '#wrapper-footer', restaurant.name);
      break;
    case Provider.sodexo:
      if (restaurant.campus === CAMPUSES.OULU.LINNANMAA.campus)
        // The recent-text block holds the opening hours as paragraphs inside
        // div.field--name-field-recent-text (the old ul/li path no longer matches).
        text = await scrapeTextContent(restaurant.url, ['#block-entityviewcontent-restaurant-recent-text .field--name-field-recent-text']);
      break;
  }

  if (!text?.length) {
    console.warn(`No text found for ${restaurant.name}`);
    return;
  }

  const now = new Date();
  const end = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000);

  const response = await client.responses.parse({
    model: runtimeConfig.openaiModel as 'gpt-6.1-terra',
    input: [
      {
        role: 'system',
        content: 'You are an expert at structured data extraction. '
          + 'You will be given unstructured text from a restaurants webpage and should convert the lunchtimes to the given format. '
          + 'Extract the lunchtimes that are valid for the given time period. '
          + 'The output date is a ISO 8601 type date string without the time. '
          + 'If the restaurants opening times differ from the lunchtimes, use the lunchtimes.'
          + 'If there are special lunch times for lukio (`Lounas lukiolaisille` etc.), ignore them and use the normal lunch times or opening times instead. '
          + `\\nThe time period is ${now.toISOString().split('T')[0]} to ${end.toISOString().split('T')[0]}.`
          + `\\nThe current day is ${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, `
          + `Week number ${getWeekNumber(now)}.`,
      },
      { role: 'user', content: text },
    ],
    text: {
      format: zodTextFormat(OpeningHours, 'opening_hours_extraction'),
    },
  });

  const times = (response.output_parsed as z.infer<typeof OpeningHours> | null)?.times;
  if (!times) return;

  const openingHours = times.flatMap((time) => {
    const day = getHelsinkiWeekday(new Date(time.day));
    const current = restaurant.openingHours?.find(o => o.day === day);
    if (!current) return [];
    // If the opening hours are the same, don't update
    if (time.open.hours === current.open.hours && time.open.minutes === current.open.minutes
      && time.close.hours === current.close.hours && time.close.minutes === current.close.minutes) {
      return [];
    }
    return [time];
  }) as NonNormalOpeningHours[];

  console.log(`Found ${openingHours.length} non-normal opening hours for ${restaurant.name}`, openingHours);

  await updateNonNormalOpeningHours(restaurant.name, openingHours);
};

const scrapeFooterBlock = async (url: string, containerSelector: string, name: string) => {
  const config = useRuntimeConfig();
  const hero = new Hero({
    connectionToCore: ConnectionToHeroCore.remote(config.heroCoreUrl),
    blockedResourceTypes: ['BlockImages', 'BlockMedia', 'BlockFonts'],
  });

  await hero.goto(url);

  let text = '';
  try {
    await hero.waitForLoad('AllContentLoaded', { timeoutMs: 120000 });
    await hero.waitForPaintingStable();

    const container: ISuperElement = hero.document.querySelector(containerSelector);
    if (!container) return '';

    // The footer lists several restaurants with identical markup nested a few
    // levels deep. Collect every descendant whose text contains the name and
    // keep the tightest (shortest) match, so we return the restaurant's own
    // block rather than a shared ancestor that contains all of them.
    const all = hero.document.querySelectorAll(`${containerSelector} *`);
    const length = await all.length;
    let best = '';
    for (let i = 0; i < length; i++) {
      const element = await all.item(i) as ISuperElement;
      const elementText = await element.innerText;
      if (elementText?.includes(name) && (!best || elementText.length < best.length)) {
        best = elementText;
      }
    }
    text = best;
  }
  catch (err) {
    console.error(`Failed to scrape footer block from ${url}`, err);
  }
  finally {
    await hero.close();
  }
  return text;
};

const scrapeTextContent = async (url: string, selectors: string[]) => {
  const config = useRuntimeConfig();
  const hero = new Hero({
    connectionToCore: ConnectionToHeroCore.remote(config.heroCoreUrl),
    blockedResourceTypes: ['BlockImages', 'BlockMedia', 'BlockFonts'],
  });

  await hero.goto(url);

  let text = '';
  try {
    await hero.waitForLoad('AllContentLoaded', { timeoutMs: 120000 });
    await hero.waitForPaintingStable();

    for (const selector of selectors) {
      const element: ISuperElement = hero.document.querySelector(selector);
      if (element) {
        if (text?.length) text += '\n\n';
        text += await element.innerText;
      }
    }
  }
  catch (err) {
    console.error(`Failed to scrape text content from ${url}`, err);
  }
  finally {
    await hero.close();
  }
  return text;
};
