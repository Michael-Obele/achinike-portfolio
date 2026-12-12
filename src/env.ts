import { defineEnvVars } from '@sveltejs/kit/env';

// Every variable the server reads, declared for $app/env/private.
// Values come from .env in development and from the host environment
// in production. The identity schema makes each variable OPTIONAL:
// in Kit 3 a config without a schema means the variable MUST be set,
// which would crash startup on hosts that omit optional values and
// make the coded fallbacks (seed mode, localhost default) unreachable.
export const variables = defineEnvVars({
	DATABASE_URL: { schema: (value: string | undefined) => value },
	BETTER_AUTH_SECRET: { schema: (value: string | undefined) => value },
	BETTER_AUTH_URL: { schema: (value: string | undefined) => value },
	ADMIN_EMAIL: { schema: (value: string | undefined) => value },
	ADMIN_PASSWORD: { schema: (value: string | undefined) => value }
});
