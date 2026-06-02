import BetterAuth from 'better-auth';

// This is a placeholder. Configure using env vars and Better Auth docs.
export const betterAuth = new BetterAuth({
  secret: process.env.BETTER_AUTH_SECRET ?? '',
  issuer: process.env.BETTER_AUTH_URL ?? '',
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
  },
});

export type Auth = typeof betterAuth;
