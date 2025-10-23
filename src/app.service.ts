import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
	getHello(): any {
		return {
			message: 'Welcome to NestJS REST API',
			version: '1.0.0',
			status: 'running',
			documentation: {
				auth: {
					register: 'POST /auth/register',
					login: 'POST /auth/login',
					logout: 'POST /auth/logout (requires token)',
				},
				users: {
					list: 'GET /users (requires token)',
					detail: 'GET /users/:id (requires token)',
					create: 'POST /users (requires token)',
					update: 'PUT /users/:id (requires token)',
					delete: 'DELETE /users/:id (requires token)',
				},
			},
		};
	}
}