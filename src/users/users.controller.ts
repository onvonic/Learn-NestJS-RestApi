import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	// GET /users - Get all users
	@Get()
	async findAll() {
		return await this.usersService.findAll();
	}

	// GET /users/:id - Get user by ID
	@Get(':id')
	async findOne(@Param('id') id: string) {
		return await this.usersService.findOne(+id);
	}

	// POST /users - Create new user
	@Post()
	async create(@Body() body: any) {
		return await this.usersService.create(body);
	}

	// PUT /users/:id - Update user
	@Put(':id')
	async update(@Param('id') id: string, @Body() body: any) {
		return await this.usersService.update(+id, body);
	}

	// DELETE /users/:id - Delete user
	@Delete(':id')
	async remove(@Param('id') id: string) {
		return await this.usersService.remove(+id);
	}
}