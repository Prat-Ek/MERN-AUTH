import nodemailer from "nodemailer";

import SMTPTransport from "nodemailer/lib/smtp-transport";
import { smtpConfig } from "../config/config";
import Mail, { Attachment } from "nodemailer/lib/mailer";

interface IEmailSend {
  to: string;
  subject: string;
  message: string;
  from?: string;
  attachments?: Array<Attachment> | null;
}

class EmailService {
  private transport;

  constructor() {
    try {
      const transtportConfig: SMTPTransport.Options = {
        host: smtpConfig.host,
        port: Number(smtpConfig.port),
        service: smtpConfig.service,
        auth: {
          user: smtpConfig.user,
          pass: smtpConfig.password,
        },
      };

      this.transport = nodemailer.createTransport(transtportConfig);
      console.log("***** SMTP Server connected *****");
    } catch (exception) {
      console.log(exception);
      console.log("**** ERRROR SMTP CONNECTION *****");
      process.exit(1);
    }
  }

  async sendEmail({
    to,
    subject,
    message,
    from = smtpConfig.from,
    attachments = null,
  }: IEmailSend) {
    try {
      const messageBody: Mail.Options = {
        to: to,
        subject: subject,
        html: message,
        from: from,
      };
      //
      if (attachments) {
        messageBody.attachments = attachments;
      }

      return await this.transport.sendMail(messageBody);
    } catch (exception) {
      console.log("Exception sending");
      console.error(exception);
      throw { code: 500, message: "Error sending email" };
    }
  }
}
export default EmailService;
