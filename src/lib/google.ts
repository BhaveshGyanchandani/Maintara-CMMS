const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

/** Null until both keys are set, so the button stays hidden without them. */
export const google = clientId && clientSecret ? { clientId, clientSecret, disableSignUp: true } : null;
