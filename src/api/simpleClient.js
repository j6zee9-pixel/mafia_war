/**
 * simpleClient.js
 * عميل بسيط بديلاً عن base44Client.js.
 * يوفر واجهة مشابهة للتخزين المحلي (localStorage) بدلاً من قاعدة بيانات Base44.
 */

import { simpleStorage, simpleAdmin, simpleAuth } from "@/lib/simple-storage";

export const simpleClient = {
  entities: simpleStorage,
  asServiceRole: simpleAdmin,
  auth: simpleAuth,
};

export default simpleClient;
