"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = require("./config");
const node_dns_1 = __importDefault(require("node:dns")); // Or use require('dns') for CommonJS
node_dns_1.default.setServers(["1.1.1.1", "8.8.8.8"]);
(async () => {
    try {
        await mongoose_1.default.connect(config_1.mongodbConfig.url, {
            dbName: config_1.mongodbConfig.name,
            autoCreate: true,
            autoIndex: true
        });
        console.log("****Mongodb Server connected successfully");
    }
    catch (exception) {
        console.error(exception);
        console.log("***** Error connecting mongodb ****");
        process.exit(1);
    }
})();
//# sourceMappingURL=mongodb.js.map