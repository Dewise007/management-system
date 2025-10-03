import { Controller, Get, Post, Patch, Param, Delete, Req, Res, Body } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import type { Request, Response } from 'express';
import { LoginDto } from './dto/login.user.dto';

@Controller('user')
export class UsersController {
  constructor(private readonly usersService: UserService,
   
  ) {}
  @Get()
  getUsers(){
    return [{id:1, name:'Marcus'}];
  }

  @Post("signin")
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Post('signup')
  signIn(@Body() loginDto: LoginDto, @Req() req: Request, @Res() res: Response) {
    return this.usersService.signup(loginDto, req, res)
  }
  @Post('logout')
  logout(@Req() req: Request, @Res() res: Response) {
    return this.usersService.logout(Body, req, res)
  }


  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
 

}
