"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_1 = require("../config/config");
class EmailService {
    constructor() {
        try {
            const transtportConfig = {
                host: config_1.smtpConfig.host,
                port: Number(config_1.smtpConfig.port),
                service: config_1.smtpConfig.service,
                auth: {
                    user: config_1.smtpConfig.user,
                    pass: config_1.smtpConfig.password,
                },
            };
            this.transport = nodemailer_1.default.createTransport(transtportConfig);
            console.log("***** SMTP Server connected *****");
        }
        catch (exception) {
            console.log(exception);
            console.log("**** ERRROR SMTP CONNECTION *****");
            process.exit(1);
        }
    }
    async sendEmail({ to, subject, message, from = config_1.smtpConfig.from, attachments = null, }) {
        try {
            const messageBody = {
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
        }
        catch (exception) {
            console.log("Exception sending");
            console.error(exception);
            throw { code: 500, message: "Error sending email" };
        }
    }
}
exports.default = EmailService;
//# sourceMappingURL=EmailServices.js.map