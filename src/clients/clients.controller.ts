import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('clients')
@UseGuards(JwtAuthGuard) // Protect semua endpoint
export class ClientsController {
    constructor(private readonly clientsService: ClientsService) {}

    // GET /clients - Get all clients
    @Get()
    async findAll() {
        return await this.clientsService.findAll();
    }

    // GET /clients/:id - Get client by ID
    @Get(':id')
    async findOne(@Param('id') id: string) {
        return await this.clientsService.findOne(+id);
    }

    // POST /clients - Create new client
    @Post()
    async create(@Body() body: any, @Req() request: any) {
        // Pass user ID dari token ke service
        return await this.clientsService.create(body, request.user.sub);
    }

    // PUT /clients/:id - Update client
    @Put(':id')
    async update(@Param('id') id: string, @Body() body: any) {
        return await this.clientsService.update(+id, body);
    }

    // DELETE /clients/:id - Delete client (soft delete)
    @Delete(':id')
    async remove(@Param('id') id: string) {
        return await this.clientsService.remove(+id);
    }
}