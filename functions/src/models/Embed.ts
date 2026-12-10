import { Timestamp } from "@firebase/firestore-types";
import BaseEntity from "./BaseEntity";

export interface Embed extends BaseEntity {
  partner: string;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresAt: Timestamp;
  merchantId: string;
  id: string;
  shop?: string;
  email: string;
  webhook: string;
  billId?: string;
  tokenMetaData?: any;
}
