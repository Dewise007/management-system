import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response,NextFunction } from 'express';


@Injectable()
export class AuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  // Here you would typically verify the token
  //To check the token validity, you can use a library like jsonwebtoken

  console.log(`User is authenticated with token: ${token}`);
  next();
  }
}
