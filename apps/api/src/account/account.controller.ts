import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Put, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import type { AuthenticatedUser } from '../auth/auth.constants.js';
import { ClientHeaderGuard, CurrentUser, SessionGuard } from '../auth/guards.js';
import { AccountService } from './account.service.js';
import { AddressDto, AddressKindParam, RecipeSlugParam, UpdateProfileDto } from './dto/account.dto.js';

@Controller('account')
@UseGuards(ClientHeaderGuard, SessionGuard)
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @Get('profile')
  profile(@CurrentUser() user: AuthenticatedUser, @Res({ passthrough: true }) response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    return { user };
  }

  @Patch('profile')
  async updateProfile(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdateProfileDto) {
    return { user: await this.account.updateProfile(user.id, body) };
  }

  @Get('addresses')
  async addresses(@CurrentUser() user: AuthenticatedUser, @Res({ passthrough: true }) response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    return { addresses: await this.account.listAddresses(user.id) };
  }

  @Put('addresses/:kind')
  async saveAddress(@CurrentUser() user: AuthenticatedUser, @Param() params: AddressKindParam, @Body() body: AddressDto) {
    return { address: await this.account.saveDefaultAddress(user.id, params.kind, body) };
  }

  @Get('favorites/recipes')
  async favorites(@CurrentUser() user: AuthenticatedUser, @Res({ passthrough: true }) response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    return { recipes: await this.account.listFavoriteRecipes(user.id) };
  }

  @Put('favorites/recipes/:slug')
  @HttpCode(204)
  async addFavorite(@CurrentUser() user: AuthenticatedUser, @Param() params: RecipeSlugParam): Promise<void> {
    await this.account.addFavoriteRecipe(user.id, params.slug);
  }

  @Delete('favorites/recipes/:slug')
  @HttpCode(204)
  async removeFavorite(@CurrentUser() user: AuthenticatedUser, @Param() params: RecipeSlugParam): Promise<void> {
    await this.account.removeFavoriteRecipe(user.id, params.slug);
  }

  @Get('orders')
  async orders(@CurrentUser() user: AuthenticatedUser, @Res({ passthrough: true }) response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    return { orders: await this.account.listOrders(user.id) };
  }
}
