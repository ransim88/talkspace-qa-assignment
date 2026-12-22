import { test } from '@playwright/test';
import type { NewUser } from '../data/user';

/** Prints one line with the case ID. Never pass passwords, tokens or codes. */
export function log(message: string): void {
  console.log(`[${test.info().title.split(' ')[0]}] ${message}`);
}

export function logUser(user: NewUser): void {
  log(`user: email=${user.email} nickname=${user.nickname} country=${user.country ?? 'United States'} state=${user.state || '(none)'}`);
}
