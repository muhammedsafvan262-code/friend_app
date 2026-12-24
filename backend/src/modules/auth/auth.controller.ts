import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { v4 as uuid } from 'uuid';
import { JwtAuthGuard } from '../../common/auth.guard';
import { AccountStatus, UserRole } from '../../common/roles';
import { InMemoryStore } from '../store/in-memory.store';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly store: InMemoryStore,
    private readonly jwtService: JwtService,
  ) {}

  @Post('request-otp')
  requestOtp(@Body() body: { phone: string }) {
    const phone = (body.phone || '').trim();
    const code = process.env.DEV_OTP_CODE || '123456';
    this.store.otpCodes.set(phone, code);
    return {
      success: true,
      phone,
      message: 'OTP sent successfully (dev OTP is 123456)',
      expiresInSeconds: 300,
    };
  }

  @Post('verify-otp')
  verifyOtp(
    @Body()
    body: {
      phone: string;
      otp: string;
      name?: string;
      role?: UserRole;
      city?: string;
    },
  ) {
    const phone = (body.phone || '').trim();
    const expected = this.store.otpCodes.get(phone) || process.env.DEV_OTP_CODE || '123456';
    if (body.otp !== expected) {
      return { success: false, message: 'Invalid OTP code. Use 123456 in dev mode.' };
    }

    let user = this.store.users.find((u) => u.phone === phone);
    if (!user) {
      const assignedRole = body.role || UserRole.NORMAL_USER;
      user = {
        id: uuid(),
        phone,
        name: body.name || `User ${phone.slice(-4)}`,
        role: assignedRole,
        status: AccountStatus.ACTIVE,
        city: body.city || 'Kochi',
        latitude: 9.9312,
        longitude: 76.2673,
        isPremium: assignedRole === UserRole.CELEBRITY || assignedRole === UserRole.SUPER_ADMIN,
        isOnline: true,
        dailyRandomCallLimit: 20,
        randomCallsToday: 0,
        createdAt: new Date().toISOString(),
      };
      this.store.users.push(user);

      if (assignedRole === UserRole.CELEBRITY) {
        this.store.celebrities.push({
          id: `celeb-${uuid().slice(0, 6)}`,
          userId: user.id,
          stageName: user.name,
          category: 'Creator',
          bio: 'New celebrity profile awaiting verification.',
          isVerified: false,
          isAvailableForCalls: true,
          audioEnabled: true,
          videoEnabled: true,
          rating: 5.0,
          avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
          media: [],
        });
      }

      if (assignedRole === UserRole.ORGANIZATION) {
        this.store.organizations.push({
          id: `org-${uuid().slice(0, 6)}`,
          userId: user.id,
          companyName: user.name,
          city: user.city,
          isVerified: false,
        });
      }
    }

    user.isOnline = true;
    const accessToken = this.jwtService.sign({
      sub: user.id,
      phone: user.phone,
      role: user.role,
      name: user.name,
    });

    return {
      success: true,
      accessToken,
      user,
    };
  }

  @Post('demo-login')
  demoLogin(@Body() body: { role: UserRole }) {
    const user =
      this.store.users.find((u) => u.role === body.role) || this.store.users[0];
    const accessToken = this.jwtService.sign({
      sub: user.id,
      phone: user.phone,
      role: user.role,
      name: user.name,
    });
    return {
      success: true,
      accessToken,
      user,
    };
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  me(@Req() req: any) {
    const user = this.store.users.find((u) => u.id === req.user.sub);
    return { user };
  }
}
