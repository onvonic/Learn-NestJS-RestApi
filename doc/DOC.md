# 📚 DOKUMENTASI LENGKAP - REST API NESTJS

> Panduan lengkap membuat REST API dengan NestJS, MySQL, JWT Authentication, dan Raw Query (seperti Laravel Query Builder)

---

## 📋 DAFTAR ISI

- [FASE 1: PERSIAPAN & SETUP](#fase-1-persiapan--setup)
  - [Step 1: Setup Project NestJS](#step-1-setup-project-nestjs)
  - [Step 2: Setup Database Connection](#step-2-setup-database-connection)
  - [Step 3: Penjelasan Struktur Folder](#step-3-penjelasan-struktur-folder-nestjs)
- [FASE 2: CRUD USER (Tanpa Auth)](#fase-2-crud-user-tanpa-auth)
  - [Step 4: Buat Module User](#step-4-buat-module-user)
  - [Step 5: Buat User Controller](#step-5-buat-user-controller)
  - [Step 6: Buat User Service](#step-6-buat-user-service)
  - [Step 7: Testing CRUD User](#step-7-testing-crud-user-di-postman)
- [FASE 3: AUTHENTICATION & MIDDLEWARE](#fase-3-authentication--middleware)
  - [Step 8: Setup JWT Authentication](#step-8-setup-jwt-authentication)
  - [Step 9: Buat Auth Module](#step-9-buat-auth-module-login--register)
  - [Step 10: Testing Auth & Protect Routes](#step-10-testing-auth--protect-routes)
  - [Bonus: Logout Endpoint](#bonus-logout-endpoint)
- [FASE 4: CRUD CLIENT](#fase-4-crud-client)
  - [Step 11: Buat Module Client](#step-11-buat-module-client)
  - [Step 12: Testing CRUD Client](#step-12-testing-crud-client-di-postman)
- [TROUBLESHOOTING](#troubleshooting)
- [POSTMAN AUTOMATION](#postman-automation)

---

# FASE 1: PERSIAPAN & SETUP

## Step 1: Setup Project NestJS

### A. Install NestJS CLI

```bash
npm install -g @nestjs/cli
```

Cek instalasi:
```bash
nest --version
```

### B. Buat Project Baru

```bash
nest new belajar-nestjs-api
```

Pilih **npm** sebagai package manager.

### C. Masuk ke Folder Project

```bash
cd belajar-nestjs-api
```

### D. Install Package Database

```bash
npm install @nestjs/typeorm typeorm mysql2
npm install @nestjs/config
```

### E. Test Server

```bash
npm run start:dev
```

Buka browser: `http://localhost:3000` → Harus muncul "Hello World!"

---

## Step 2: Setup Database Connection

### A. Buat File `.env`

Di root folder project, buat file `.env`:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=nestjs_learning

# App Configuration
PORT=3000

# JWT Configuration
JWT_SECRET=8f4e7d9c2b1a6f5e3d8c7b4a9e6f2d1c5b8a7e4d9f6c3b2a1e8d7c4b9f6a5e3d2
JWT_EXPIRES_IN=1d
```

**⚠️ Sesuaikan dengan database MySQL kamu!**

### B. Edit `src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // Load environment variables
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Database connection
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'test',
      entities: [],
      synchronize: false,
      logging: true,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

### C. Edit `src/main.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors();
  
  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  console.log(`🚀 Server running on http://localhost:${port}`);
}
bootstrap();
```

### D. Test Koneksi Database

Edit `src/app.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): any {
    return {
      message: 'Welcome to NestJS REST API',
      version: '1.0.0',
      status: 'running',
    };
  }
}
```

Edit `src/app.controller.ts`:

```typescript
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): any {
    return this.appService.getHello();
  }
}
```

Restart server dan test: `http://localhost:3000`

---

## Step 3: Penjelasan Struktur Folder NestJS

### Perbandingan dengan Laravel

| Laravel | NestJS | Fungsi |
|---------|--------|--------|
| `routes/api.php` | `*.controller.ts` | Define endpoint/route |
| `app/Http/Controllers/` | `*.controller.ts` | Handle HTTP request |
| `app/Services/` | `*.service.ts` | Logic bisnis & query DB |
| `app/Models/` | `*.entity.ts` (opsional) | Model/Entity |
| `app/Providers/` | `*.module.ts` | Register service |
| `config/database.php` | `.env` + `app.module.ts` | Konfigurasi database |

### Struktur Folder

```
src/
├── app.controller.ts    # Route & Controller
├── app.service.ts       # Logic bisnis
├── app.module.ts        # Register module
└── main.ts              # Entry point
```

### Konsep Module di NestJS

Setiap fitur dibuat dalam 1 module terpisah:

```
src/
├── users/
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── auth/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
└── app.module.ts
```

---

# FASE 2: CRUD USER (Tanpa Auth)

## Step 4: Buat Module User

### Generate Module, Controller, Service

```bash
nest generate module users
nest generate controller users --no-spec
nest generate service users --no-spec
```

Output:
```
CREATE src/users/users.module.ts
CREATE src/users/users.controller.ts
CREATE src/users/users.service.ts
UPDATE src/app.module.ts
```

### File `src/users/users.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService]
})
export class UsersModule {}
```

---

## Step 5: Buat User Controller

### File `src/users/users.controller.ts`

```typescript
import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users
  @Get()
  async findAll() {
    return await this.usersService.findAll();
  }

  // GET /users/:id
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.usersService.findOne(+id);
  }

  // POST /users
  @Post()
  async create(@Body() body: any) {
    return await this.usersService.create(body);
  }

  // PUT /users/:id
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return await this.usersService.update(+id, body);
  }

  // DELETE /users/:id
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.usersService.remove(+id);
  }
}
```

---

## Step 6: Buat User Service

### File `src/users/users.service.ts`

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class UsersService {
  constructor(
    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  // GET ALL USERS
  async findAll() {
    const users = await this.dataSource.query(
      'SELECT id, username, email, name, phone, is_active, created_at, updated_at FROM users WHERE is_active = 1'
    );
    
    return {
      success: true,
      message: 'Users retrieved successfully',
      data: users,
    };
  }

  // GET USER BY ID
  async findOne(id: number) {
    const users = await this.dataSource.query(
      'SELECT id, username, email, name, phone, is_active, created_at, updated_at FROM users WHERE id = ? AND is_active = 1',
      [id]
    );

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
    const { username, email, password, name, phone } = data;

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

    const { username, email, name, phone } = data;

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

  // DELETE USER (Soft Delete)
  async remove(id: number) {
    // Check if user exists
    const user = await this.dataSource.query(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (user.length === 0) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Soft delete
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
```

---

## Step 7: Testing CRUD User di Postman

### 1. GET All Users

**Request:**
- Method: `GET`
- URL: `http://localhost:3000/users`

**Response:**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": [...]
}
```

### 2. GET User by ID

**Request:**
- Method: `GET`
- URL: `http://localhost:3000/users/1`

**Response:**
```json
{
  "success": true,
  "message": "User retrieved successfully",
  "data": {...}
}
```

### 3. POST Create User

**Request:**
- Method: `POST`
- URL: `http://localhost:3000/users`
- Body (JSON):
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123",
  "name": "Test User",
  "phone": "081234567890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {...}
}
```

### 4. PUT Update User

**Request:**
- Method: `PUT`
- URL: `http://localhost:3000/users/1`
- Body (JSON):
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "name": "Test User Updated",
  "phone": "081234567999"
}
```

### 5. DELETE User

**Request:**
- Method: `DELETE`
- URL: `http://localhost:3000/users/1`

**Response:**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

# FASE 3: AUTHENTICATION & MIDDLEWARE

## Step 8: Setup JWT Authentication

### A. Install Package JWT

```bash
npm install @nestjs/jwt @nestjs/passport passport passport-jwt
npm install bcrypt
npm install --save-dev @types/passport-jwt @types/bcrypt
```

### B. Generate Auth Module

```bash
nest generate module auth
nest generate controller auth --no-spec
nest generate service auth --no-spec
```

### C. Setup Auth Module

**File `src/auth/auth.module.ts`:**

```typescript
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
        secret: configService.get<string>('JWT_SECRET') || '8f4e7d9c2b1a6f5e3d8c7b4a9e6f2d1c5b8a7e4d9f6c3b2a1e8d7c4b9f6a5e3d2',
        signOptions: {
          expiresIn: (configService.get<string>('JWT_EXPIRES_IN') || '1d') as any,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
```

### D. Buat JWT Guard

Buat folder `src/auth/guards/` dan file `jwt-auth.guard.ts`:

```typescript
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException('Token not found');
    }
    
    try {
      const payload = await this.jwtService.verifyAsync(token);
      request['user'] = payload;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
    
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
```

---

## Step 9: Buat Auth Module (Login & Register)

### A. Auth Service

**File `src/auth/auth.service.ts`:**

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectDataSource()
    private dataSource: DataSource,
    private jwtService: JwtService,
  ) {}

  // REGISTER
  async register(data: any) {
    const { username, email, password, name, phone } = data;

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

    // Hash password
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

  // LOGIN
  async login(data: any) {
    const { username, password } = data;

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
  private async generateToken(user: any): Promise<string> {
    const payload = {
      sub: user.id,
      username: user.username,
      email: user.email,
    };

    return await this.jwtService.signAsync(payload);
  }

  // Verify Token
  async verifyToken(token: string) {
    try {
      return await this.jwtService.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

### B. Auth Controller

**File `src/auth/auth.controller.ts`:**

```typescript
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
```

---

## Step 10: Testing Auth & Protect Routes

### 1. Register User

**Request:**
- Method: `POST`
- URL: `http://localhost:3000/auth/register`
- Body:
```json
{
  "username": "newuser",
  "email": "newuser@example.com",
  "password": "password123",
  "name": "New User",
  "phone": "081234567890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {...},
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login

**Request:**
- Method: `POST`
- URL: `http://localhost:3000/auth/login`
- Body:
```json
{
  "username": "admin",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {...},
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Protect Users Routes

**Update `src/users/users.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [AuthModule],
  controllers: [UsersController],
  providers: [UsersService]
})
export class UsersModule {}
```

**Update `src/users/users.controller.ts`:**

```typescript
import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard) // Protect semua endpoint
export class UsersController {
  // ... sama seperti sebelumnya
}
```

### 4. Test Protected Route

**Request tanpa token:**
- Method: `GET`
- URL: `http://localhost:3000/users`

**Response:**
```json
{
  "message": "Token not found",
  "error": "Unauthorized",
  "statusCode": 401
}
```

**Request dengan token:**
- Method: `GET`
- URL: `http://localhost:3000/users`
- Headers: `Authorization: Bearer <your-token>`

**Response:** ✅ Berhasil dapat data

---

## Bonus: Logout Endpoint

Logout endpoint sudah ada di `auth.controller.ts`. Test dengan:

**Request:**
- Method: `POST`
- URL: `http://localhost:3000/auth/logout`
- Headers: `Authorization: Bearer <your-token>`

**Response:**
```json
{
  "success": true,
  "message": "Logout successful",
  "user": {
    "sub": 1,
    "username": "admin",
    "email": "admin@example.com"
  }
}
```

---

# FASE 4: CRUD CLIENT

## Step 11: Buat Module Client

### A. Generate Module

```bash
nest generate module clients
nest generate controller clients --no-spec
nest generate service clients --no-spec
```

### B. Setup Clients Module

**File `src/clients/clients.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ClientsController } from './clients.controller';
import { ClientsService } from './clients.service';

@Module({
  imports: [AuthModule],
  controllers: [ClientsController],
  providers: [ClientsService]
})
export class ClientsModule {}
```

### C. Clients Controller

**File `src/clients/clients.controller.ts`:**

```typescript
import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('clients')
@UseGuards(JwtAuthGuard)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  async findAll() {
    return await this.clientsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.clientsService.findOne(+id);
  }

  @Post()
  async create(@Body() body: any, @Req() request: any) {
    return await this.clientsService.create(body, request.user.sub);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return await this.clientsService.update(+id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.clientsService.remove(+id);
  }
}
```

### D. Clients Service

**File `src/clients/clients.service.ts`:**

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class ClientsService {
  constructor(
    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  // GET ALL CLIENTS
  async findAll() {
    const clients = await this.dataSource.query(`
      SELECT 
        c.*,
        u.username as created_by_username,
        u.name as created_by_name
      FROM master_client c
      LEFT JOIN users u ON c.created_by = u.id
      WHERE c.is_active = 1
      ORDER BY c.created_at DESC
    `);

    return {
      success: true,
      message: 'Clients retrieved successfully',
      data: clients,
    };
  }

  // GET CLIENT BY ID
  async findOne(id: number) {
    const clients = await this.dataSource.query(`
      SELECT 
        c.*,
        u.username as created_by_username,
        u.name as created_by_name
      FROM master_client c
      LEFT JOIN users u ON c.created_by = u.id
      WHERE c.id = ? AND c.is_active = 1
    `, [id]);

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
        message: 'Customer code already exists',
      };
    }

    // Insert new client
    const result = await this.dataSource.query(`
      INSERT INTO master_client (
        customer_code, customer_name, customer_phone, customer_email,
        customer_address, customer_city, customer_province, customer_postal_code,
        is_active, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, NOW(), NOW())
    `, [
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

    // Check if customer_code is being changed and already used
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
    const client = await this.dataSource.query(
      'SELECT id FROM master_client WHERE id = ?',
      [id]
    );

    if (client.length === 0) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }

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
```

---

## Step 12: Testing CRUD Client di Postman

### 1. Login Dulu

**POST** `http://localhost:3000/auth/login`

```json
{
  "username": "admin",
  "password": "password123"
}
```

Save token ke variable Postman.

### 2. GET All Clients

**Request:**
- Method: `GET`
- URL: `http://localhost:3000/clients`
- Authorization: `Bearer {{token}}`

### 3. POST Create Client

**Request:**
- Method: `POST`
- URL: `http://localhost:3000/clients`
- Authorization: `Bearer {{token}}`
- Body:
```json
{
  "customer_code": "CUST001",
  "customer_name": "PT Maju Jaya",
  "customer_phone": "021-12345678",
  "customer_email": "info@majujaya.com",
  "customer_address": "Jl. Sudirman No. 123",
  "customer_city": "Jakarta",
  "customer_province": "DKI Jakarta",
  "customer_postal_code": "12190"
}
```

### 4. GET Client by ID

**Request:**
- Method: `GET`
- URL: `http://localhost:3000/clients/1`
- Authorization: `Bearer {{token}}`

### 5. PUT Update Client

**Request:**
- Method: `PUT`
- URL: `http://localhost:3000/clients/1`
- Authorization: `Bearer {{token}}`
- Body:
```json
{
  "customer_code": "CUST001",
  "customer_name": "PT Maju Jaya Sejahtera",
  "customer_phone": "021-12345679",
  "customer_email": "info@majujaya.co.id",
  "customer_address": "Jl. Sudirman No. 123 Lt. 5",
  "customer_city": "Jakarta Selatan",
  "customer_province": "DKI Jakarta",
  "customer_postal_code": "12190"
}
```

### 6. DELETE Client

**Request:**
- Method: `DELETE`
- URL: `http://localhost:3000/clients/1`
- Authorization: `Bearer {{token}}`

---

# TROUBLESHOOTING

## Error: Cannot find name 'JwtModule'

**Solusi:** Pastikan sudah import:
```typescript
import { JwtModule } from '@nestjs/jwt';
```

## Error: Invalid token

**Penyebab:** Token dibuat dengan secret key berbeda

**Solusi:**
1. Pastikan `.env` sudah benar
2. Restart server full (Ctrl+C lalu `npm run start:dev`)
3. Login ulang untuk dapat token baru

## Error: Duplicate entry for key 'customer_code'

**Solusi:** Sudah ditangani di function `update()` dengan validasi duplicate check

## Error: Token not found

**Penyebab:** Header Authorization tidak ada atau salah format

**Solusi:** Pastikan header: `Authorization: Bearer <token>`

---

# POSTMAN AUTOMATION

## Auto-Save Token After Login

Di request **POST /auth/login** → Tab **Scripts** → **Post-response**:

```javascript
// Auto-save token after login
if (pm.response.code === 200 || pm.response.code === 201) {
    var response = pm.response.json();
    
    if (response.success && response.data && response.data.access_token) {
        pm.collectionVariables.set("AuthorizationBearerToken", response.data.access_token);
        console.log("✅ Token saved to COLLECTION!");
        console.log("Token:", response.data.access_token);
    } else {
        console.log("❌ Token not found in response");
    }
} else {
    console.log("❌ Login failed - Status:", pm.response.code);
}
```

## Auto-Clear Token After Logout

Di request **POST /auth/logout** → Tab **Scripts** → **Post-response**:

```javascript
// Auto-clear token after logout
if (pm.response.code === 200 || pm.response.code === 201) {
    var response = pm.response.json();
    
    if (response.success) {
        pm.collectionVariables.set("AuthorizationBearerToken", "");
        console.log("✅ Logout successful!");
        console.log("🗑️ Token cleared from variable!");
    }
} else if (pm.response.code === 401) {
    pm.collectionVariables.set("AuthorizationBearerToken", "");
    console.log("🗑️ Token cleared!");
}
```

## Cara Pakai Variable di Request

Di semua protected endpoint:
- Tab **Authorization**
- Type: **Bearer Token**
- Token: `{{AuthorizationBearerToken}}`

---

# ENDPOINT SUMMARY

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ❌ | API Info |
| POST | `/auth/register` | ❌ | Register user |
| POST | `/auth/login` | ❌ | Login & get token |
| POST | `/auth/logout` | ✅ | Logout |
| GET | `/users` | ✅ | Get all users |
| GET | `/users/:id` | ✅ | Get user by ID |
| POST | `/users` | ✅ | Create user |
| PUT | `/users/:id` | ✅ | Update user |
| DELETE | `/users/:id` | ✅ | Delete user |
| GET | `/clients` | ✅ | Get all clients |
| GET | `/clients/:id` | ✅ | Get client by ID |
| POST | `/clients` | ✅ | Create client |
| PUT | `/clients/:id` | ✅ | Update client |
| DELETE | `/clients/:id` | ✅ | Delete client |

---

# STRUKTUR DATABASE

## Table: users

```sql
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Table: master_client

```sql
CREATE TABLE `master_client` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `customer_code` varchar(20) NOT NULL,
  `customer_name` varchar(100) NOT NULL,
  `customer_phone` varchar(20) NOT NULL,
  `customer_email` varchar(100) DEFAULT NULL,
  `customer_address` text DEFAULT NULL,
  `customer_city` varchar(50) DEFAULT NULL,
  `customer_province` varchar(50) DEFAULT NULL,
  `customer_postal_code` varchar(10) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `customer_code` (`customer_code`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `master_client_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

# PERBANDINGAN NESTJS vs LARAVEL

| Fitur | Laravel | NestJS |
|-------|---------|--------|
| **Raw Query** | `DB::select()` | `dataSource.query()` |
| **Query Builder** | `DB::table('users')` | `dataSource.query()` |
| **Hash Password** | `Hash::make()` | `bcrypt.hash()` |
| **Verify Password** | `Hash::check()` | `bcrypt.compare()` |
| **JWT Token** | `$user->createToken()` | `jwtService.signAsync()` |
| **Middleware** | `Route::middleware('auth')` | `@UseGuards(JwtAuthGuard)` |
| **Validation** | `$request->validate()` | Class Validator (DTO) |
| **Environment** | `env('KEY')` | `process.env.KEY` |
| **Request Body** | `$request->all()` | `@Body()` |
| **Route Param** | `$request->route('id')` | `@Param('id')` |
| **Response** | `return response()->json()` | `return { ... }` |

---

# TIPS & BEST PRACTICES

## 1. Selalu Pakai Raw Query dengan Prepared Statement

✅ **BENAR:**
```typescript
await this.dataSource.query(
  'SELECT * FROM users WHERE id = ?',
  [id]
);
```

❌ **SALAH (SQL Injection!):**
```typescript
await this.dataSource.query(
  `SELECT * FROM users WHERE id = ${id}`
);
```

## 2. Gunakan Soft Delete

Jangan hapus data permanent, gunakan flag `is_active`:
```typescript
await this.dataSource.query(
  'UPDATE users SET is_active = 0 WHERE id = ?',
  [id]
);
```

## 3. Hash Password Sebelum Simpan

```typescript
const hashedPassword = await bcrypt.hash(password, 10);
```

## 4. Jangan Simpan Token di Database

JWT bersifat stateless. Token disimpan di client (localStorage/cookie).

## 5. Validasi Input di Production

Untuk production, tambahkan validation dengan `class-validator`.

## 6. Environment Variables

Jangan hardcode config. Selalu pakai `.env` file.

## 7. Error Handling

Gunakan try-catch dan HTTP Exception yang sesuai:
```typescript
throw new NotFoundException('User not found');
throw new UnauthorizedException('Invalid credentials');
```

---

# NEXT STEPS (Advanced)

Kalau mau lanjut belajar, bisa implement:

1. **Validation & DTO** - Validasi input dengan `class-validator`
2. **Response Interceptor** - Format response global
3. **Pagination** - Limit & offset untuk list data
4. **Search & Filter** - Query parameter untuk filter
5. **Role & Permission** - Authorization based on roles
6. **File Upload** - Upload gambar/dokumen
7. **Email Service** - Kirim email notifikasi
8. **Logging** - Winston atau Pino untuk logging
9. **Testing** - Unit test & E2E test
10. **Docker** - Containerize aplikasi

---

# SELESAI! 🎉

Kamu sudah berhasil membuat **REST API lengkap** dengan:
- ✅ Authentication (JWT)
- ✅ CRUD Users & Clients
- ✅ Raw Query (seperti Laravel)
- ✅ Soft Delete
- ✅ Error Handling
- ✅ Protected Routes
- ✅ Auto-tracking created_by

**Happy Coding!** 🚀

---

**Dibuat dengan ❤️ untuk pembelajaran NestJS**

**Versi:** 1.0.0  
**Tanggal:** October 24, 2025