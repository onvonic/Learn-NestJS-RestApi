import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}
    // POST /auth/register
    @Post('register')
    async register(@Body() body: any) {
        return await this.authService.register(body);
    }
    // POST /auth/login
    @Post('login')
    async login(@Body() body: any) {
        return await this.authService.login(body);
    }
    // POST /auth/logout
    @Post('logout')
    @UseGuards(JwtAuthGuard)
    async logout(@Req() request: any) {
        return {
            success: true,
            message: 'Logout successful',
            user: request.user,
        };
    }
}