export function offer() {
	const e = process.env;
	const amount = Number(e.BETA_CENTS);
	if (
		e.BETA_ENABLED === "true" &&
		e.STRIPE_SECRET_KEY &&
		e.STRIPE_WEBHOOK_SECRET &&
		e.BETA_INCLUDED &&
		e.BETA_MANUAL &&
		e.BETA_DELIVERY &&
		Date.parse(e.BETA_DELIVERY) > Date.now() &&
		e.BETA_REFUND &&
		Number.isSafeInteger(amount) &&
		amount > 0
	)
		return {
			amount,
			included: e.BETA_INCLUDED,
			manual: e.BETA_MANUAL,
			delivery: e.BETA_DELIVERY,
			refund: e.BETA_REFUND,
		};
	return null;
}
