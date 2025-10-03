import { Module, NestModule, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { AuthMiddleware } from './middleware/auth/auth.middleware';
import type { MiddlewareConsumer } from '@nestjs/common/interfaces/middleware/middleware-consumer.interface';

import { TodolistModule } from './todolist/todolist.module';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          //this sets the time to live to 60 seconds. 10000ms = 10 sec
          ttl: 10,
          // I can only send 2 requests in 10 seconds
          limit: 2,
        },
      ],
    }),
    JwtModule.register({
        secret: process.env.JWT_SECRET || '11330206cf',
      global: true, // optional - makes the module available globally
      signOptions: { expiresIn: '1d' }, // optional
    }),
    UserModule,
    // ProductModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        //I can also import entities like this
        //entities: [User],
        //synchronize: configService.get<boolean>('DB_SYNCHRONIZE'),
        synchronize: true,
        autoLoadEntities: true,
      }),
    }),
    DatabaseModule,
    AuthModule,
    TodolistModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    //here I have set up my throttler guard for the entire application(globally)

    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    //configure the middleware here if not applied globally in main.ts
    //consumer.apply(AuthMiddleware).forRoutes('users'); // Apply to specific route

    //this means for every  route inside the appmodule apply this middleware

    //this method hear is only for the routh
    //consumer.apply(AuthMiddleware).forRoutes('/user','/'); // Apply to all routes

    consumer.apply(AuthMiddleware).exclude(('/user')).forRoutes({path: '*', method: RequestMethod.GET}); // Apply to all routes
  }
}
//export { AppService };
