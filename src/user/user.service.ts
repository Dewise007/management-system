
import { HttpException, Injectable, Req, Res, UnauthorizedException,NotFoundException,} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './Entity/user.entity';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';
//import express from 'express';
import type { Request, Response } from 'express';
import { LoginDto } from './dto/login.user.dto';

@Injectable()
export class UserService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>, private jwtService: JwtService){}
  async create(payload: CreateUserDto) {
    const {email, password, ...rest} = payload;
    const user = await this.userRepo.findOne({where:{email:email}})
    if (user){
      throw new HttpException(`User already exists`, 400)
    }
    const hashedPassword = await argon2.hash(password)
    const userDetails =await this.userRepo.save({
      email,
      password: hashedPassword,
      ...rest
    })
    const { password: userPassword, ...userWithoutPassword } = userDetails;
const userPayload = { id: userDetails.id, email: userDetails.email };
return {
  access_token: await this.jwtService.signAsync(userPayload),
  user: userWithoutPassword,
    }
  }

  async update(id, payload: UpdateUserDto) {
    const user = await this.userRepo.findOneBy({id})
    if (!user) {
      throw new HttpException(`User invalid`, 401)
    }
    await this.userRepo.update(id, payload)
    return {
      message: `User successfully updated`
    }
  }

  async deleteUser(id) {
    const user = await this.userRepo.findOneBy({id})
    if (!user) {
      throw new HttpException(`User Invalid`, 401)
    }
    await this.userRepo.delete(id)
    return {
      message: `User successfully deleted`
    }
  }

  async findEmail(email:string){
    const mail = await this.userRepo.findOneBy({email})
    if (!mail){
      throw new UnauthorizedException()
    }
    return mail
  }
  
  async signup(payload: LoginDto, @Req()req:Request, @Res()res:Response){
    const {email, password}= payload;
    const user = await this.userRepo.findOneBy({email})
    if (!user){
      throw new HttpException(`No email found`, 400)
    }
    const checkedPassword = await this.verifyPassword(user.password, password)
    if(!checkedPassword){
      throw new HttpException(`Sorry password does not exist`, 400)
    }
    const token = await this.jwtService.signAsync({
      email: user.email,
      id: user.id
    })
    res.cookie('isAuthenticated', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000
    });
    return res.send({
      success: true,
      userToken: token,
    })
  }

  async logout(Body: unknown, @Req()
req: Request, @Res()
res: Response){
    const clearCookie = res.clearCookie(`isAuthenticated`)

    const response = res.send(`User succesfully logout`);
    console.log({clearCookie, response})

    return {
      clearCookie,
      response
    }
  }

  async findAll(): Promise<User[]> {

    return await this.userRepo.find();
  }


  async findOne(id: any): Promise<User> {
      const user = await this.userRepo.findOneBy({ id });
      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }
      return user;
    }
  
    /**
     * Remove user by ID
     */
    async remove(id: any ) {
      const user = await this.userRepo.findOneBy({ id });
      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }
      await this.userRepo.delete(id);
      return { message: `User with ID ${id} deleted successfully` };
    }

  async user (headers: any): Promise<any>{
    const authorizationHeader = headers.authorization; 
    if (authorizationHeader) {
      const token = authorizationHeader.replace('Bearer ', '');
      try {
        const decoded = this.jwtService.verify(token);
        const id = decoded?.['id']; 
       const user = await this.userRepo.findOneBy({ id });
if (!user) {
  throw new UnauthorizedException('User not found');
}
return { id: id, name: user.name, email: user.email, role: user.role };
      }
      catch(error){
        throw new UnauthorizedException('Invalid token')
      }
    }
    else {
      throw new UnauthorizedException('Invalid or missing bearer token')
    }
  }

  async verifyPassword(
    hashedPassword: string,
    plainPassword: string,
  ): Promise<boolean>
{
  try {
    return await argon2.verify(hashedPassword,plainPassword);
  } catch(err){
    return false
  }
}}
//decrepted code
// const {password, ...rest} = user
// return rest