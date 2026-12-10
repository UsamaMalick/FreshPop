import * as admin from 'firebase-admin';
import { getAdmin } from '../services/admin';
import * as express from 'express';
import * as jwt from 'jsonwebtoken';

const isTokenValid = (token: admin.auth.DecodedIdToken): boolean => {
  if (token.exp > Math.round(Date.now() / 1000)) {
    return true;
  }

  return false;
};

const checkShopifySessionToken = (token) => {
  let session;
  try {
    session = jwt.verify(token, process.env.SHOPIFY_CLIENT_SECRET);
  } catch (err) {
    console.log(err);
  }
  return session;
};

export default async function auth(
  req: express.Request,
  res: express.Response,
  next: () => void
) {
  if (undefined === req.headers.auth || null === req.headers.auth) {
    res.statusCode = 401;
    res.json({ message: 'Invalid Request!', error: 'No auth' });
    return;
  }

  try {
    const idToken = req.headers.auth as string;
    const user = await getAdmin().auth().verifyIdToken(idToken);

    if (isTokenValid(user)) {
      res.locals.userId = user.uid;
      if (req.headers.Shopify && req.headers.Shopify === "true") {
        const checked = checkShopifySessionToken(req.headers.authorization);
        if (checked && checked.sid) {
          res.locals.sid = checked.sid;
          next();
        } else {
          res.json({ message: 'Invalid token!', code: 'IVT' });
        }
      } else {
        next();
      }
    } else {
      res.json({ message: 'Invalid token!', code: 'IVT' });
    }
  } catch (error) {
    res.json({ message: 'Invalid Request!', error: error });
  }
}
