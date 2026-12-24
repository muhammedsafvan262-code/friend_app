import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { v4 as uuid } from 'uuid';
import { JwtAuthGuard, RolesGuard } from '../../common/auth.guard';
import { Roles, UserRole } from '../../common/roles';
import { InMemoryStore } from '../store/in-memory.store';

@ApiTags('Celebrities & Subscriptions')
@Controller('celebrities')
export class CelebritiesController {
  constructor(private readonly store: InMemoryStore) {}

  @Get()
  listCelebrities() {
    return this.store.celebrities;
  }

  @Get('plans')
  listPlans() {
    return this.store.plans;
  }

  @Post('subscribe')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  subscribe(@Req() req: any, @Body() body: { planId: string }) {
    const user = this.store.users.find((u) => u.id === req.user.sub);
    if (!user) throw new NotFoundException('User not found');
    const plan = this.store.plans.find((p) => p.id === body.planId);
    if (!plan) throw new NotFoundException('Subscription plan not found');

    user.isPremium = true;
    user.premiumUntil = new Date(Date.now() + plan.durationDays * 86400_000).toISOString();
    return {
      success: true,
      message: `Subscribed to ${plan.name}. Celebrity audio & video calls are now unlocked!`,
      user,
    };
  }

  @Post('media')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CELEBRITY, UserRole.SUPER_ADMIN)
  addMedia(
    @Req() req: any,
    @Body() body: { mediaType: 'photo' | 'video'; url: string; caption: string },
  ) {
    let celeb = this.store.celebrities.find((c) => c.userId === req.user.sub);
    if (!celeb) celeb = this.store.celebrities[0];

    const media = {
      id: uuid(),
      celebrityId: celeb.id,
      mediaType: body.mediaType || 'photo',
      url:
        body.url ||
        'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800',
      caption: body.caption || 'New update!',
      createdAt: new Date().toISOString(),
    };
    celeb.media.unshift(media);
    return { success: true, media };
  }

  @Patch('availability')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CELEBRITY, UserRole.SUPER_ADMIN)
  toggleAvailability(
    @Req() req: any,
    @Body() body: { isAvailableForCalls: boolean; audioEnabled?: boolean; videoEnabled?: boolean },
  ) {
    const celeb = this.store.celebrities.find((c) => c.userId === req.user.sub);
    if (!celeb) throw new NotFoundException('Celebrity profile not found');
    celeb.isAvailableForCalls = body.isAvailableForCalls;
    if (typeof body.audioEnabled === 'boolean') celeb.audioEnabled = body.audioEnabled;
    if (typeof body.videoEnabled === 'boolean') celeb.videoEnabled = body.videoEnabled;
    return { success: true, celebrity: celeb };
  }
}
