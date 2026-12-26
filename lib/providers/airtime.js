/**
 * Airtime supplier adapter.
 * Complete this only after selecting a licensed/authorized supplier and receiving
 * its API docs, sandbox credentials, authentication rules and callback contract.
 */
export async function purchaseAirtime({ order }) {
  if (!process.env.AIRTIME_PROVIDER_BASE_URL || !process.env.AIRTIME_PROVIDER_API_KEY) {
    return { accepted: false, status: 'not_configured' };
  }
  throw new Error('Airtime provider adapter requires the selected supplier API specification.');
}
