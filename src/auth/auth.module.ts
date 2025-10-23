import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
	imports: [
		JwtModule.registerAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: async (configService: ConfigService) => ({
				global: true,
				secret: configService.get < string > ('JWT_SECRET') || '8f4e7d9c2b1a6f5e3d8c7b4a9e6f2d1c5b8a7e4d9f6c3b2a1e8d7c4b9f6a5e3d2',
				signOptions: {
					expiresIn: (configService.get < string > ('JWT_EXPIRES_IN') || '1d') as any,
				},
			}),
		}),
	],
	controllers: [AuthController],
	providers: [AuthService],
	exports: [AuthService, JwtModule],
})
export class AuthModule {}