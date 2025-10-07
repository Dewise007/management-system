import { Injectable, ConflictException } from '@nestjs/common'; // Removed unused imports
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import * as bcrypt from 'bcrypt';
interface User {
  id: number;
  email: string;
  password: string;
}

// Simulated database (for development ONLY - data will reset on app restart)
const users: User[] = [];
let userIdCounter = 1;

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {} // userService: any removed

  // SIGNUP
 async signup(email: string, password: string): Promise<any> {
  const existingUser = users.find((user) => user.email === email);
  if (existingUser) {
    throw new ConflictException('Email already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser: User = { id: userIdCounter++, email, password: hashedPassword };
  users.push(newUser);

  const payload = { sub: newUser.id, email: newUser.email };
  const accessToken = await this.jwtService.signAsync(payload);

  return {
    message: 'User created successfully',
    userId: newUser.id,
    email: newUser.email,
    access_token: accessToken,
  };
}

  // SIGNIN
  async signin(email: string, password: string, res: Response): Promise<any> {
    const user = users.find((user) => user.email === email);

    if (!user) {
      return { success: false, message: 'User not found' };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return { success: false, message: 'Invalid password' };
    }

    const payload = { email: user.email, sub: user.id };
    const accessToken = this.jwtService.sign(payload);

    res.cookie('jwt', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // Use secure in production
      maxAge: 3600000, // 1 hour
      sameSite: 'lax', // Corrected to lowercase 'lax' for standard compliance
    });

    return {
      success: true,
      message: 'Signed in successfully',
      user: {
        id: user.id,
        // name: user.email, // Removed 'name' as it's not in User interface
        email: user.email,
      },
      token: accessToken,
      serverTime: new Date().toISOString(),
    };
  }

  // LOGOUT
  async logout(res: Response) {
    res.clearCookie('jwt', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });
    return { message: 'Logged out successfully' };
  }
}