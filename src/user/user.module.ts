import { UsersController } from './user.controller';
import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from 'src/user/Entity/user.entity';
import { JwtModule } from '@nestjs/jwt';
 //import { jwtConstants } from './constants/jwtConstants';
import * as dotenv from 'dotenv';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from 'src/jwtstrategy/jwt.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';


dotenv.config()


@Module({
  imports: [TypeOrmModule.forFeature([User]),
   ConfigModule.forRoot({
        isGlobal:true,
         envFilePath: '.env',
      }),
  JwtModule.register({
    global: true,
    secret: process.env.JWT_SECRET,
    signOptions: { expiresIn: '2h' },
  }),
  PassportModule.register({
    defaultStrategy: 'jwt',
    session: true
  })
],
  controllers: [UsersController],
  providers: [UserService, JwtStrategy,],
  exports: [PassportModule, JwtStrategy, UserService, TypeOrmModule],
})
export class UserModule {}
