import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        @InjectDataSource() private dataSource: DataSource,
        private jwtService: JwtService,
    ) {}

    // REGISTER - Create new user dengan hash password
    async register(data: any) {
        const {
            username,
            email,
            password,
            name,
            phone
        } = data;

        // Check if username or email already exists
        const existingUser = await this.dataSource.query(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );

        if (existingUser.length > 0) {
            return {
                success: false,
                message: 'Username or email already exists',
            };
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert new user
        const result = await this.dataSource.query(
            'INSERT INTO users (username, email, password, name, phone, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, NOW(), NOW())',
            [username, email, hashedPassword, name, phone || null]
        );

        // Get inserted user
        const newUser = await this.dataSource.query(
            'SELECT id, username, email, name, phone, is_active FROM users WHERE id = ?',
            [result.insertId]
        );

        // Generate JWT token
        const token = await this.generateToken(newUser[0]);

        return {
            success: true,
            message: 'User registered successfully',
            data: {
                user: newUser[0],
                access_token: token,
            },
        };
    }

    // LOGIN - Verify password & generate token
    async login(data: any) {
        const {
            username,
            password
        } = data;

        // Get user by username or email
        const users = await this.dataSource.query(
            'SELECT id, username, email, password, name, phone, is_active FROM users WHERE (username = ? OR email = ?) AND is_active = 1',
            [username, username]
        );

        if (users.length === 0) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const user = users[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Remove password from response
        delete user.password;

        // Generate JWT token
        const token = await this.generateToken(user);

        return {
            success: true,
            message: 'Login successful',
            data: {
                user: user,
                access_token: token,
            },
        };
    }

    // Generate JWT Token
    private async generateToken(user: any): Promise < string > {
        const payload = {
            sub: user.id,
            username: user.username,
            email: user.email,
        };

        return await this.jwtService.signAsync(payload);
    }

    // Verify Token (untuk dipake di guard)
    async verifyToken(token: string) {
        try {
            return await this.jwtService.verifyAsync(token);
        } catch {
            throw new UnauthorizedException('Invalid token');
        }
    }
}