import express, { Application } from "express"
import path from "path";
import router from "./router";
import ErrorHandling from "./middleware/ErrorHandling";
import "./config/mongodb"
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
const app: Application = express();
app.use(cors());
// Throttle
const limits = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 100,
  legacyHeaders: true
})

app.use(limits)     // global limitx
// XSS
app.use(helmet());
//body parser
app.use(express.json({
    limit:"1mb"
}))
app.use(express.urlencoded({
    limit:"1 mb"
}))

// Static files
app.use(express.static(path.join(process.cwd(), "public")));
app.use("/assets", express.static(path.join(process.cwd(), "public", "uploads")));

app.use (router)


app.use((req, res, next) => {
    next({
        code:404, message:"Resource Not Found"
    }) 



})
app.use(ErrorHandling);
export default app