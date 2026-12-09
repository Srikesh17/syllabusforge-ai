export const defaultModelPricing = {};

export function calculateEstimatedCost({ inputTokens, outputTokens, pricingRow }) {
  if (!pricingRow) {
    return { estimatedCost: null, currency: null, pricingVersionId: null };
  }
  if (inputTokens === null || inputTokens === undefined || outputTokens === null || outputTokens === undefined) {
    return { estimatedCost: null, currency: pricingRow.currency || 'USD', pricingVersionId: pricingRow.id || null };
  }
  const inCost = (Number(inputTokens) / 1_000_000) * Number(pricingRow.input_price_per_million_tokens);
  const outCost = (Number(outputTokens) / 1_000_000) * Number(pricingRow.output_price_per_million_tokens);
  return {
    estimatedCost: Number((inCost + outCost).toFixed(6)),
    currency: pricingRow.currency || 'USD',
    pricingVersionId: pricingRow.id || null
  };
}
