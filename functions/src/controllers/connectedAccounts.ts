import * as express from 'express';
import * as firebase from 'firebase-admin';
import UserService from '../services/database/user';
import transFormAccounts from '../util/transFormAccounts';

export async function getAccounts(req: express.Request, res: express.Response) {
  const userId: string = res.locals.userId;
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }

  try {
    const user = await UserService.get(userId);

    if (undefined === user.accounts) {
      return res.json({
        success: true,
        accounts: [],
        message: 'no connected accounts for user',
      });
    }
    const accountList = transFormAccounts(user.accounts);

    return res.json({ success: true, accounts: accountList });
  } catch (error) {
    return res.json({ success: false, error });
  }
}

export async function removeAccount(
  req: express.Request,
  res: express.Response
) {
  const userId: string = res.locals.userId;
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }

  const accountId: string = req.params.id;
  const accountType: string = req.params.accountType;

  if (undefined === accountId) {
    return res.json({ success: false, error: 'can not identify accountId' });
  }

  try {
    const { accounts } = await UserService.get(userId);
    let accountToDelete = {};

    if (
      undefined !== accounts &&
      undefined !== accounts[accountType] &&
      Array.isArray(accounts[accountType])
    ) {
      accountToDelete = accounts[accountType].find(
        (acc) => acc.id === accountId || acc.username === accountId
      );
      if (!accountToDelete)
        return res.json({ success: false, error: 'can not find account' });
    }

    await UserService.patch(userId, {
      accounts: {
        [accountType]:
          firebase.firestore.FieldValue.arrayRemove(accountToDelete),
      },
    });
    res.json({ success: true });
  } catch (error) {
    return res.json({ success: false, error });
  }
}
