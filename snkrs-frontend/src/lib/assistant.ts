import { available, brands, money, products, productText, type Product } from './catalog';
import { DISCOUNT_CODE, DISCOUNT_RATE, FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from './store';

export const RECOMMENDATION_COUNT = 3;
export const SEMANTIC_WEIGHT = 10;
export const STYLE_MATCH_WEIGHT = 5;

export interface Preferences {
  budget?: number;
  minBudget?: number;
  size?: number;
  brand?: string;
  color?: string;
  style?: string;
}
export interface Recommendation {
  product: Product;
  reason: string;
}
export interface Answer {
  text: string;
  recommendations: Recommendation[];
  preferences: Preferences;
}

export function parsePreferences(query: string, previous: Preferences = {}): Preferences {
  const text = query.toLowerCase();
  const next = /\b(reset|start over|anything)\b/.test(text) ? {} : { ...previous };
  if (/\b(any brand|all brands)\b/.test(text)) delete next.brand;
  if (/\b(any colo[u]?r|all colo[u]?rs)\b/.test(text)) delete next.color;
  if (/\b(no budget|any price)\b/.test(text)) {
    delete next.budget;
    delete next.minBudget;
  }
  const budget = text.match(
    /(?:under|below|less than|up to|budget(?: of)?|max(?:imum)?)\s*\$?\s*(\d+(?:\.\d+)?)/,
  );
  if (budget) next.budget = Number(budget[1]) * 100;
  const min = text.match(/(?:over|above|at least)\s*\$?\s*(\d+(?:\.\d+)?)/);
  if (min) next.minBudget = Number(min[1]) * 100;
  const size = text.match(/\bsize\s*(\d+(?:\.\d+)?)/);
  if (size) next.size = Number(size[1]);
  const brand = brands.find((brand) => text.includes(brand.toLowerCase()));
  if (brand) next.brand = brand;
  const color = ['black', 'white', 'grey', 'green', 'red', 'silver', 'cream', 'brown', 'blue'].find(
    (color) => new RegExp(`\\b${color}\\b`).test(text),
  );
  if (color) next.color = color;
  if (/\bgray\b/.test(text)) next.color = 'grey';
  const style = [
    'walking',
    'comfort',
    'minimal',
    'retro',
    'statement',
    'everyday',
    'technical',
  ].find((style) => text.includes(style));
  if (style) next.style = style;
  return next;
}

export function recommend(
  query: string,
  previous: Preferences = {},
  semanticScores?: Record<string, number>,
): Answer {
  const preferences = parsePreferences(query, previous);
  const text = query.toLowerCase();
  if (/\b(shipping|delivery|return|payment|real order)\b/.test(text))
    return {
      text: `This is a portfolio demo: no payment is collected and nothing ships. Demo delivery is ${money(SHIPPING_COST)}, or free on a bag of ${money(FREE_SHIPPING_THRESHOLD)} before discounts. Try ${DISCOUNT_CODE} for ${DISCOUNT_RATE * 100}% off. Orders stay in this browser.`,
      recommendations: [],
      preferences,
    };
  const tokens = text
    .split(/\W+/)
    .filter(
      (word) =>
        word.length > 2 && !['the', 'for', 'and', 'want', 'show', 'some', 'with'].includes(word),
    );
  const ranked = products
    .filter(
      (product) =>
        (preferences.budget === undefined || product.price <= preferences.budget) &&
        (preferences.minBudget === undefined || product.price >= preferences.minBudget) &&
        (preferences.size === undefined || available(product, preferences.size)) &&
        (!preferences.brand || product.brand === preferences.brand) &&
        (!preferences.color ||
          product.color === preferences.color ||
          product.colorway.toLowerCase().includes(preferences.color)),
    )
    .map((product) => ({
      product,
      score:
        (semanticScores?.[product.id] || 0) * SEMANTIC_WEIGHT +
        tokens.filter((token) => productText(product).toLowerCase().includes(token)).length +
        (preferences.style && product.tags.includes(preferences.style) ? STYLE_MATCH_WEIGHT : 0),
    }))
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price);
  if (!ranked.length)
    return {
      text: 'No pairs match all of those preferences. Try a higher budget, another size, “any brand,” or “any color.” I won’t quietly ignore your limits.',
      recommendations: [],
      preferences,
    };
  const recommendations = ranked.slice(0, RECOMMENDATION_COUNT).map(({ product }) => ({
    product,
    reason: [
      preferences.style && product.tags.includes(preferences.style)
        ? `Matches your ${preferences.style} preference`
        : `${product.silhouette} · ${product.cushion.toLowerCase()} feel`,
      preferences.budget !== undefined ? 'within your budget' : product.material,
      preferences.size !== undefined
        ? `US ${preferences.size} available in the demo`
        : product.colorway,
    ].join(' · '),
  }));
  return {
    text: `I found ${recommendations.length} ${recommendations.length === 1 ? 'pair' : 'pairs'} for your rotation. Prices and sizes come directly from this demo catalog. Tell me a budget, color, brand or size to narrow it down.`,
    recommendations,
    preferences,
  };
}
