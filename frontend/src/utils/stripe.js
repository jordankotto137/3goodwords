import { loadStripe } from '@stripe/stripe-js';

// Use environment variable or fallback to test key
const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51234567890abcdef';

const stripePromise = loadStripe(stripePublishableKey);

export default stripePromise;

