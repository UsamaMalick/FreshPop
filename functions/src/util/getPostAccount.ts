import { Accounts } from '../models/Accounts';

export default function getPostAccount(accountId: string, accounts: Accounts) {
  if (undefined === accounts) {
    console.log('Account has no connected accounts');
    return;
  }

  // Facebook accounts (check if needed?)
  if (accounts.facebook && Array.isArray(accounts.facebook)) {
    for (const account of accounts.facebook) {
      if (account.id === accountId) {
        return { ...account, accountType: 'facebook' };
      }
    }
  }

  // Facebook pages
  if (accounts.facebookPages && Array.isArray(accounts.facebookPages)) {
    for (const page of accounts.facebookPages) {
      if (page.id === accountId) {
        return { ...page, accountType: 'facebook' };
      }
    }
  }

  // Instagram
  if (accounts.instagram && Array.isArray(accounts.instagram)) {
    for (const account of accounts.instagram) {
      if (account.id === accountId) {
        return { ...account, accountType: 'instagram' };
      }
    }
  }

  // Twitter
  if (accounts.twitter && Array.isArray(accounts.twitter)) {
    for (const account of accounts.twitter) {
      if (account.id === accountId) {
        return { ...account, accountType: 'twitter' };
      }
    }
  }

  // LinkedIn
  if (accounts.linkedin && Array.isArray(accounts.linkedin)) {
    for (const account of accounts.linkedin) {
      if (account.id === accountId) {
        return { ...account, accountType: 'linkedin' };
      }
    }
  }

  // Pinterest
  if (accounts.pinterest && Array.isArray(accounts.pinterest)) {
    for (const account of accounts.pinterest) {
      if (account.boardName === accountId) {
        return { ...account, accountType: 'pinterest', id: account.boardId };
      }
    }
  }
}
