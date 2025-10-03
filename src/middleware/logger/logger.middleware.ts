import { NextFunction, Request, response } from "express";

export function loggerMiddleware(req:Request, res:Response, next: NextFunction) {
    console.log(`Incomed Request: ${req.method} ${req.url}`);
 next();

}