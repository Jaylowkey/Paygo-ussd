/**
 * Payment adapters fail closed until official merchant API access is configured.
 * Verify provider callbacks and payment status server-side before airtime fulfillment.
 */
export async function initiatePayment({ order, method }) {
  const prefix = method === 'mpesa' ? 'MPESA' : 'EMOLA';
  if (!process.env[`${prefix}_PROVIDER_BASE_URL`] || !process.env[`${prefix}_PROVIDER_API_KEY`]) {
    return { accepted: false, status: 'not_configured' };
  }
  throw new Error(`${method} adapter requires the contracted payment API specification.`);
}
