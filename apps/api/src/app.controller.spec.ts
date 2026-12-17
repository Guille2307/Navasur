import { describe, expect, it, vi } from 'vitest';
import { AppController } from './app.controller.js';
import type { AppService } from './app.service.js';

describe('AppController', () => {
  it('returns the health status from the service', async () => {
    const service = { getHealth: vi.fn().mockResolvedValue({ status: 'ok', service: 'navasur-api', database: 'up' }) };
    const controller = new AppController(service as unknown as AppService);
    await expect(controller.getHealth()).resolves.toEqual({ status: 'ok', service: 'navasur-api', database: 'up' });
  });
});
