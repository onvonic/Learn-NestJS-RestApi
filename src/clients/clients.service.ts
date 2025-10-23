import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class ClientsService {
    constructor(
        @InjectDataSource() private dataSource: DataSource,
    ) {}

    // GET ALL CLIENTS
    async findAll() {
        const clients = await this.dataSource.query(`SELECT c.*, u.username as created_by_username, u.name as created_by_name FROM master_client c LEFT JOIN users u ON c.created_by = u.id WHERE c.is_active = 1 ORDER BY c.created_at DESC`);
        return {
            success: true,
            message: 'Clients retrieved successfully',
            data: clients,
        };
    }
    // GET CLIENT BY ID
    async findOne(id: number) {
        const clients = await this.dataSource.query(`SELECT c.*, u.username as created_by_username, u.name as created_by_name FROM master_client c LEFT JOIN users u ON c.created_by = u.id WHERE c.id = ? AND c.is_active = 1`, [id]);

        if (clients.length === 0) {
            throw new NotFoundException(`Client with ID ${id} not found`);
        }

        return {
            success: true,
            message: 'Client retrieved successfully',
            data: clients[0],
        };
    }

    // CREATE CLIENT
    async create(data: any, userId: number) {
        const {
            customer_code,
            customer_name,
            customer_phone,
            customer_email,
            customer_address,
            customer_city,
            customer_province,
            customer_postal_code,
        } = data;

        // Check if customer_code already exists
        const existing = await this.dataSource.query(
            'SELECT id FROM master_client WHERE customer_code = ?',
            [customer_code]
        );

        if (existing.length > 0) {
            return {
                success: false,
                message: 'Client code already exists',
            };
        }

        // Insert new client
        const result = await this.dataSource.query(`INSERT INTO master_client ( customer_code, customer_name, customer_phone, customer_email, customer_address, customer_city, customer_province, customer_postal_code, is_active, created_by, created_at, updated_at ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, NOW(), NOW())`, [
            customer_code,
            customer_name,
            customer_phone,
            customer_email || null,
            customer_address || null,
            customer_city || null,
            customer_province || null,
            customer_postal_code || null,
            userId,
        ]);
        // Get inserted client
        const newClient = await this.dataSource.query(`
      SELECT 
        c.*,
        u.username as created_by_username,
        u.name as created_by_name
      FROM master_client c
      LEFT JOIN users u ON c.created_by = u.id
      WHERE c.id = ?
    `, [result.insertId]);

        return {
            success: true,
            message: 'Client created successfully',
            data: newClient[0],
        };
    }

    // UPDATE CLIENT
    async update(id: number, data: any) {
        // Check if client exists
        const client = await this.dataSource.query(
            'SELECT id, customer_code FROM master_client WHERE id = ?',
            [id]
        );

        if (client.length === 0) {
            throw new NotFoundException(`Client with ID ${id} not found`);
        }

        const {
            customer_code,
            customer_name,
            customer_phone,
            customer_email,
            customer_address,
            customer_city,
            customer_province,
            customer_postal_code,
        } = data;

        // Check if customer_code is being changed and if it's already used by another client
        if (customer_code !== client[0].customer_code) {
            const existing = await this.dataSource.query(
                'SELECT id FROM master_client WHERE customer_code = ? AND id != ?',
                [customer_code, id]
            );

            if (existing.length > 0) {
                return {
                    success: false,
                    message: 'Customer code already exists',
                };
            }
        }

        // Update client
        await this.dataSource.query(`
    UPDATE master_client SET
      customer_code = ?,
      customer_name = ?,
      customer_phone = ?,
      customer_email = ?,
      customer_address = ?,
      customer_city = ?,
      customer_province = ?,
      customer_postal_code = ?,
      updated_at = NOW()
    WHERE id = ?
  `, [
            customer_code,
            customer_name,
            customer_phone,
            customer_email || null,
            customer_address || null,
            customer_city || null,
            customer_province || null,
            customer_postal_code || null,
            id,
        ]);

        // Get updated client
        const updatedClient = await this.dataSource.query(`
    SELECT 
      c.*,
      u.username as created_by_username,
      u.name as created_by_name
    FROM master_client c
    LEFT JOIN users u ON c.created_by = u.id
    WHERE c.id = ?
  `, [id]);

        return {
            success: true,
            message: 'Client updated successfully',
            data: updatedClient[0],
        };
    }
    // DELETE CLIENT (Soft Delete)
    async remove(id: number) {
        // Check if client exists
        const client = await this.dataSource.query(
            'SELECT id FROM master_client WHERE id = ?',
            [id]
        );

        if (client.length === 0) {
            throw new NotFoundException(`Client with ID ${id} not found`);
        }

        // Soft delete
        await this.dataSource.query(
            'UPDATE master_client SET is_active = 0, updated_at = NOW() WHERE id = ?',
            [id]
        );

        return {
            success: true,
            message: 'Client deleted successfully',
        };
    }
}