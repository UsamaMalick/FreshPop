import { EmailTemplates } from "./EmailTemplates";
import shopifyDataRequest from "./emailTemplates/shopifyDataRequest";

export default interface EmailData {
  email: string;
  subject?: string;
  template: EmailTemplates;
  data: shopifyDataRequest;
}
