import { getAdmin } from "./admin";

export function signUp(email: string, password: string) {
  return getAdmin()
    .auth()
    .createUser({ email, password })
    .then((userCredentials) => userCredentials)
    .catch((err) => {
      console.log('error: ', err);
    });
}

export function customToken(uid: string) {
  return getAdmin()
    .auth()
    .createCustomToken(uid)
    .then((customToken) => customToken)
    .catch((err) => {
      console.log('error: ', err);
    });
}

export function getUserByEmail(email: string) {
  return getAdmin().auth().getUserByEmail(email);
}

export function getUser(id: string) {
  return getAdmin().auth().getUser(id);
}
