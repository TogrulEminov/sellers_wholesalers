const FEATURE_PATTERN = /(\d+(?:[.,]\d+)?)\s?(ml|qr|gr|kq|lt|l)\b/i;

export function extractProductFeature(name: string): string | null {
  const match = name.match(FEATURE_PATTERN);
  if (!match) return null;
  const [, amount, unit] = match;
  return `${amount.replace(",", ".")}${unit.toUpperCase()}`;
}

export function productMatchesFeature(name: string, feature: string): boolean {
  return extractProductFeature(name) === feature;
}
