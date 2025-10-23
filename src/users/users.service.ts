import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class UsersService {
    constructor(
        @InjectDataSource() private dataSource: DataSource,
    ) {}
    // GET ALL USERS 
    async findAll() {
        const users = await this.dataSource.query('SELECT id, username, email, name, phone, is_active, created_at, updated_at FROM users WHERE is_active = 1');
        return {
            success: true,
            message: 'Users retrieved successfully',
            data: users,
        };
    }
    // GET USER BY ID
    async findOne(id: number) {
        const users = await this.dataSource.query('SELECT id, username, email, name, phone, is_active, created_at, updated_at FROM users WHERE id = ? AND is_active = 1', [id]);
        if (users.length === 0) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }
        return {
            success: true,
            message: 'User retrieved successfully',
            data: users[0],
        };
    }
    // CREATE USER
    async create(data: any) {
        const {
            username,
            email,
            password,
            name,
            phone
        } = data;
        // Check if username or email already exists
        const existingUser = await this.dataSource.query('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
        if (existingUser.length > 0) {
            return {
                success: false,
                message: 'Username or email already exists',
            };
        }
        // Insert new user
        const result = await this.dataSource.query(
            'INSERT INTO users (username, email, password, name, phone, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, NOW(), NOW())',
            [username, email, password, name, phone || null]
        );

        // Get inserted user
        const newUser = await this.dataSource.query(
            'SELECT id, username, email, name, phone, is_active, created_at, updated_at FROM users WHERE id = ?',
            [result.insertId]
        );

        return {
            success: true,
            message: 'User created successfully',
            data: newUser[0],
        };
    }
    // UPDATE USER
    async update(id: number, data: any) {
        // Check if user exists
        const user = await this.dataSource.query(
            'SELECT id FROM users WHERE id = ?',
            [id]
        );

        if (user.length === 0) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }

        const {
            username,
            email,
            name,
            phone
        } = data;

        // Update user
        await this.dataSource.query(
            'UPDATE users SET username = ?, email = ?, name = ?, phone = ?, updated_at = NOW() WHERE id = ?',
            [username, email, name, phone || null, id]
        );

        // Get updated user
        const updatedUser = await this.dataSource.query(
            'SELECT id, username, email, name, phone, is_active, created_at, updated_at FROM users WHERE id = ?',
            [id]
        );

        return {
            success: true,
            message: 'User updated successfully',
            data: updatedUser[0],
        };
    }
    // DELETE USER
    async remove(id: number) {
        // Check if user exists
        const user = await this.dataSource.query(
            'SELECT id FROM users WHERE id = ?',
            [id]
        );
        if (user.length === 0) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }
        // Soft delete (set is_active = 0)
        await this.dataSource.query(
            'UPDATE users SET is_active = 0, updated_at = NOW() WHERE id = ?',
            [id]
        );
        return {
            success: true,
            message: 'User deleted successfully',
        };
    }
}