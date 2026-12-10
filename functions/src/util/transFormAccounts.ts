import AccountOverview from "../models/AccountOverview";
import { Accounts } from "../models/Accounts";

export default function transFormAccounts(
  accounts: Accounts
): AccountOverview[] {
  const list: AccountOverview[] = [];
  if (undefined === accounts) {
    console.log('Account has no connected accounts');
    return [];
  }

  // Facebook accounts
  if (accounts.facebook && Array.isArray(accounts.facebook)) {
    accounts.facebook.forEach((account) => {
      list.push({
        id: account.id,
        username: account.username,
        avatar: account.avatar,
        accountType: 'facebook',
      });
    });
  }

  // Facebook pages
  if (accounts.facebookPages && Array.isArray(accounts.facebookPages)) {
    accounts.facebookPages.forEach((account) => {
      list.push({
        id: account.id,
        username: account.username,
        avatar: '',
        accountType: 'facebookPage',
      });
    });
  }

  // Instagram
  if (accounts.instagram && Array.isArray(accounts.instagram)) {
    accounts.instagram.forEach((account) => {
      list.push({
        id: account.id,
        username: account.username,
        avatar: account.avatar,
        accountType: 'instagram',
      });
    });
  }

  // Twitter
  if (accounts.twitter && Array.isArray(accounts.twitter)) {
    accounts.twitter.forEach((account) => {
      list.push({
        id: account.id,
        username: account.username,
        avatar: account.avatar,
        accountType: 'twitter',
      });
    });
  }

  // LinkedIn
  if (accounts.linkedin && Array.isArray(accounts.linkedin)) {
    accounts.linkedin.forEach((account) => {
      list.push({
        id: account.id,
        username: account.username,
        avatar: account.avatar,
        accountType: 'linkedin',
      });
    });
  }

  // Pinterest
  if (accounts.pinterest && Array.isArray(accounts.pinterest)) {
    accounts.pinterest.forEach((account) => {
      list.push({
        id: account.username,
        username: account.username,
        boardName: account.boardName,
        boardId: account.boardId,
        avatar: account.avatar,
        accountType: 'pinterest',
      });
    });
  }

  return list;
}
