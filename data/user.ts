import { randomUUID } from 'node:crypto';

export interface NewUser {
  email: string;
  password: string;
  nickname: string;
  /** Leave both country fields out to keep the page default, United States. */
  country?: string;
  countryCode?: string;
  /** Only US users have a state. Leave both fields out for other countries. */
  state?: string;
  stateCode?: string;
}

export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const id = randomUUID().slice(0, 8);
  const isUs = !overrides.country || overrides.countryCode === 'US';
  return {
    email: `qa+${id}@example.com`,
    password: `Qa-${randomUUID()}`,
    nickname: `qa${id}`,
    ...(isUs && { state: 'New York', stateCode: 'NY' }),
    ...overrides,
  };
}
