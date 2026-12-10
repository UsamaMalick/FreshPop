// eslint-disable-next-line @typescript-eslint/no-var-requires
const functions = require('firebase-functions');
import contentPoster from "./jobs/contentPoster";
import app from "./app";
require('dotenv').config();

// const port = process.env.PORT || 5000;
const port = 5000;

// app.listen(port, () => {
//   return console.log(`server is listening on ${port}`);
// });

const runtimeOpts = {
  timeoutSeconds: 300,
  memory: '256MB',
};

// --- API ---
exports['prod_api'] = functions.runWith(runtimeOpts).https.onRequest(app);
exports['acc_api'] = functions.runWith(runtimeOpts).https.onRequest(app);
exports['dev_api'] = functions.runWith(runtimeOpts).https.onRequest(app);

// --- Jobs ---
exports['prod_poster'] = functions
  .runWith({
    timeoutSeconds: 540,
    memory: '256MB',
  })
  .pubsub.schedule('0,15,30,45 0-23 * * *')
  .onRun((context) => {
    contentPoster()
      .then()
      .catch((error) => console.error(error));
    return null;
  });
exports['acc_poster'] = functions
  .runWith({
    timeoutSeconds: 540,
    memory: '256MB',
  })
  .pubsub.schedule('0,15,30,45 0-23 * * *')
  .onRun((context) => {
    contentPoster()
      .then()
      .catch((error) => console.error(error));
    return null;
  });
exports['dev_poster'] = functions
  .runWith({
    timeoutSeconds: 540,
    memory: '256MB',
  })
  .pubsub.schedule('0,15,30,45 0-23 * * *')
  .onRun((context) => {
    contentPoster()
      .then()
      .catch((error) => console.error(error));
    return null;
  });

// import { v4 as uuidv4 } from 'uuid';
// import post from './services/database/post';
// import moment = require("moment");
// async function createTestPosts() {
//   const accountIds = ['107064881720019', '17841407648682684', 'E6C1OxIFRD', '1055139313992851456', '2889352679'];
//   const accountTypes = ['facebook', 'facebookPages', 'instagram', 'twitter', 'linkedin', 'pinterest'];

//   for (let i = 0; i < 10; i++) {
//     await post.create({
//       userId: 'kgJZ8ibqbq8N2rf2gPBt',
//       accountId: accountIds[Math.floor(Math.random() * accountIds.length)],
//       accountType: accountTypes[Math.floor(Math.random() * accountTypes.length)],
//       contentType: Math.random() < 0.5 ? 'product' : 'blog',
//       contentId: uuidv4(),
//       body: 'Message',
//       media: 'https://www.ikgastarten.nl/sites/default/files/styles/content_top/public/vraag_naar_product_of_dienst.jpg?itok=qRzySpAV&timestamp=1570794184',
//       createdAt: moment().subtract(Math.floor(Math.random() * 32), 'day').toDate().toISOString()
//     });
//   }
// }

// createTestPosts().then();

// Testing
// console.log('contentPoster');
// contentPoster()
//   .then()
//   .catch((error) => console.error(error));
