import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { v4 as uuid } from 'uuid';
import { JwtAuthGuard, RolesGuard } from '../../common/auth.guard';
import { AccountStatus, Roles, UserRole } from '../../common/roles';
import { InMemoryStore } from '../store/in-memory.store';

@ApiTags('Super Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly store: InMemoryStore) {}

  @Get('overview')
  getOverview() {
    const totalRevenueInr =
      this.store.bookings.reduce((sum, b) => sum + b.totalInr, 0) +
      this.store.users.filter((u) => u.isPremium && u.role === UserRole.NORMAL_USER).length * 499;

    return {
      totalUsers: this.store.users.length,
      onlineUsers: this.store.users.filter((u) => u.isOnline).length,
      blockedUsers: this.store.users.filter((u) => u.status === AccountStatus.BLOCKED).length,
      totalCelebrities: this.store.celebrities.length,
      totalEvents: this.store.events.length,
      totalBookings: this.store.bookings.length,
      openSupportTickets: this.store.supportTickets.filter((t) => t.status !== 'RESOLVED').length,
      totalCalls: this.store.callSessions.length,
      totalRevenueInr,
      recentRestrictions: this.store.restrictions.slice(0, 10),
    };
  }

  @Get('users')
  listUsers() {
    return this.store.users;
  }

  @Patch('users/:id/status')
  updateUserStatus(
    @Req() req: any,
    @Param('id') userId: string,
    @Body()
    body: {
      status: AccountStatus;
      reason?: string;
      dailyRandomCallLimit?: number;
    },
  ) {
    const user = this.store.users.find((u) => u.id === userId);
    if (!user) throw new NotFoundException('User not found');

    user.status = body.status;
    if (typeof body.dailyRandomCallLimit === 'number') {
      user.dailyRandomCallLimit = body.dailyRandomCallLimit;
    }

    const actionMap: Record<AccountStatus, 'BLOCK' | 'RESTRICT' | 'SUSPEND' | 'UNBLOCK'> = {
      [AccountStatus.BLOCKED]: 'BLOCK',
      [AccountStatus.RESTRICTED]: 'RESTRICT',
      [AccountStatus.SUSPENDED]: 'SUSPEND',
      [AccountStatus.ACTIVE]: 'UNBLOCK',
    };

    const log = {
      id: uuid(),
      userId: user.id,
      adminId: req.user.sub,
      actionType: actionMap[body.status],
      reason: body.reason || 'Updated by Super Admin',
      createdAt: new Date().toISOString(),
    };
    this.store.restrictions.unshift(log);

    return { success: true, user, log };
  }

  @Patch('celebrities/:id/verify')
  verifyCelebrity(@Param('id') celebId: string, @Body() body: { isVerified: boolean }) {
    const celeb = this.store.celebrities.find((c) => c.id === celebId);
    if (!celeb) throw new NotFoundException('Celebrity not found');
    celeb.isVerified = body.isVerified;
    return { success: true, celebrity: celeb };
  }
}
