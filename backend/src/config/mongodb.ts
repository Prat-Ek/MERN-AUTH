import mongoose from "mongoose";
import { mongodbConfig } from "./config";
import dns from "node:dns"; // Or use require('dns') for CommonJS
dns.setServers(["1.1.1.1", "8.8.8.8"]);

(async() => { 
    try {
        await mongoose.connect(mongodbConfig.url as string, {
            dbName:mongodbConfig.name,
                autoCreate:true,
            autoIndex:true
        })
        console.log ("****Mongodb Server connected successfully")

    } catch (exception) { 
        console.error(exception)
        console.log("***** Error connecting mongodb ****")
        process.exit(1)
    }
})()