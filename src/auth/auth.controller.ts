import {
  Body,
  Controller,
  Post,
  Get,
  Res,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto/signup.dto';
import { SigninDto } from './dto/signin.dto/signin.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // 🟢 Signup
  @Post('signup')
  async signup(@Body() signupDto: SignupDto) : Promise<any> {
    const { email, password } = signupDto;
    return this.authService.signup(email, password);
  }

  // 🟢 Signin
  @Post('signin')
  async signin(
    @Body() signinDto: SigninDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.signin(signinDto.email, signinDto.password, res);
  }

  // 🟢 Logout
  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    return this.authService.logout(res);
  }

  // 🔒 Get current user (protected)
  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  getCurrentUser(@Req() req: Request) {
    return req.user;
  }
}
