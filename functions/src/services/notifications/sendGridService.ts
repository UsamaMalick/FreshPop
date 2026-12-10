import * as sgMail from '@sendgrid/mail';
import EmailData from '../../models/notifications/EmailData';
sgMail.setApiKey(process.env.SENDGRID_API_KEY as string);

export async function sendEmail(emailData: EmailData): Promise<void> {
  try {
    await sgMail.send({
      to: emailData.email,
      from: 'hello@freshpop.app',
      subject: emailData.subject,
      templateId: emailData.template,
      dynamicTemplateData: emailData.data,
    });
  } catch (error) {
    console.error(error);

    if ((error as { response: { body: string } }).response) {
      console.error((error as { response: { body: string } }).response.body);
    }
  }
}
