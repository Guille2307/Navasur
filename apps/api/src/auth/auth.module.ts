import { Global, Module } from '@nestjs/common';
import { AccountTokensService } from './account-tokens.service.js';
import { ActionThrottleService } from './action-throttle.service.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { ClientHeaderGuard, RolesGuard, SessionGuard } from './guards.js';
import { LoginThrottleService } from './login-throttle.service.js';

@Global()
@Module({
  controllers: [AuthController],
  providers: [AuthService, LoginThrottleService, ActionThrottleService, AccountTokensService, SessionGuard, RolesGuard, ClientHeaderGuard],
  exports: [AuthService, SessionGuard, RolesGuard, ClientHeaderGuard],
})
export class AuthModule {}
