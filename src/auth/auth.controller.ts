import { Body, Controller, Post, Res, UseGuards, Get, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto/signup.dto';
import { SigninDto } from './dto/signin.dto/signin.dto';
import { AuthGuard } from '@nestjs/passport';
import type { Response, Request } from 'express'; // Added Request type for @Req()

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // Signup Route
  @Post('signup')
  async signup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto.email, signupDto.password);
  }

  // Signin Route - Modified @Res() to use { passthrough: true }
  @Post('signin')
  async signin(@Body() signinDto: SigninDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.signin(signinDto.email, signinDto.password, res);
    // NestJS will now handle sending the 'result' object as JSON with a 200 status
    // after the cookie has been set by the service.
    return result;
  }

  // Logout Route
  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) { // Also added passthrough for consistency
    return this.authService.logout(res);
  }

  // Protected Route Example
  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  publicEndpoint(@Req() req: Request) { // Used Request type here
    return req.user; // JWT payload { userId, email }
  }

  // ... (commented-out routes, left as is) ...
}