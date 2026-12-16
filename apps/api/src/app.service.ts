import { Injectable } from '@nestjs/common';
import { DatabaseService } from './database.service.js';
import { ProductService } from './product.service.js';

@Injectable()
export class AppService {
  constructor(
    private readonly database: DatabaseService,
    private readonly products: ProductService,
  ) {}

  async getHealth() {
    const database = await this.database.health();
    return { status: database === 'up' ? 'ok' : 'degraded', service: 'navasur-api', database };
  }

  async getProducts() {
    return this.products.getProducts();
  }
}
