import { randomUUID } from 'node:crypto';

export interface NewUser {
  email: string;
  password: string;
  nickname: string;
  state: string;
  stateCode: string;
}

export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const id = randomUUID().slice(0, 8);
  return {
    email: `qa+${id}@example.com`,
    password: `Qa-${randomUUID()}`,
    nickname: `qa${id}`,
    state: 'New York',
    stateCode: 'NY',
    ...overrides,
  };
}
