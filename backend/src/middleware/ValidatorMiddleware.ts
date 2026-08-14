import type { Request, Response, NextFunction } from "express";
import { ZodError, ZodObject } from "zod";



const bodyValidator = (schema: ZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
      try {
        console.log("BODY:", req.body);
        const data = req.body;
        if (!data) {
          throw { code: 422, message: "Data not set" };
        }

        const parsedData = await schema.parseAsync(data);

        req.body = parsedData;
        next();
      } catch (exception) {
        console.log("ZOD/ERROR:", exception);

        if (exception instanceof ZodError) {
          const errBag: Record<string, string> = {};

          exception.issues.forEach((error) => {
            console.log("ISSUE:", error);

            errBag[error.path.join(".")] = error.message;
          });

          console.log("ERROR BAG:", errBag);

          next({
            code: 400,
            detail: errBag,
            message: "Validation Failed",
          });
        } else {
          next(exception);
        }
      }
  };
};

export default bodyValidator;
