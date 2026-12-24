import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { v4 as uuid } from 'uuid';
import { JwtAuthGuard } from '../../common/auth.guard';
import { InMemoryStore } from '../store/in-memory.store';

@ApiTags('Calls')
@Controller('calls')
export class CallsController {
  constructor(private readonly store: InMemoryStore) {}

  @Post('random-match')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  quickRandomMatch(@Req() req: any) {
    const user = this.store.users.find((u) => u.id === req.user.sub);
    if (!user) throw new NotFoundException('User not found');

    if (user.dailyRandomCallLimit > 0 && user.randomCallsToday >= user.dailyRandomCallLimit) {
      throw new ForbiddenException('Daily random call limit reached. Upgrade to Premium for unlimited calls.');
    }

    const candidates = this.store.users.filter(
      (u) =>
        u.id !== user.id &&
        u.role === 'NORMAL_USER' &&
        u.isOnline &&
        u.status === 'ACTIVE' &&
        !this.store.blockedPairs.has(`${user.id}:${u.id}`) &&
        !this.store.blockedPairs.has(`${u.id}:${user.id}`),
    );

    if (candidates.length === 0) {
      return {
        matched: false,
        status: 'WAITING',
        message: 'Waiting for another online friend to join...',
      };
    }

    const partner = candidates[Math.floor(Math.random() * candidates.length)];
    const roomName = `random-${uuid().slice(0, 8)}`;
    user.randomCallsToday += 1;

    const session = {
      id: uuid(),
      type: 'RANDOM_FRIEND' as const,
      callerId: user.id,
      callerName: user.name,
      calleeId: partner.id,
      calleeName: partner.name,
      roomName,
      status: 'CONNECTED' as const,
      startedAt: new Date().toISOString(),
    };
    this.store.callSessions.unshift(session);

    return {
      matched: true,
      session,
      partner: {
        id: partner.id,
        name: partner.name,
        city: partner.city,
      },
      rtc: {
        provider: 'livekit',
        url: process.env.LIVEKIT_URL || 'wss://demo.livekit.local',
        roomName,
        token: `dev-livekit-token-${roomName}-${user.id}`,
      },
    };
  }

  @Post('celebrity')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  callCelebrity(
    @Req() req: any,
    @Body() body: { celebrityId: string; mode: 'audio' | 'video' },
  ) {
    const user = this.store.users.find((u) => u.id === req.user.sub);
    if (!user) throw new NotFoundException('User not found');

    if (!user.isPremium) {
      throw new ForbiddenException(
        'Premium subscription is required to call celebrities. Please upgrade your plan.',
      );
    }

    const celeb = this.store.celebrities.find((c) => c.id === body.celebrityId);
    if (!celeb) throw new NotFoundException('Celebrity not found');
    if (!celeb.isAvailableForCalls) {
      return {
        success: false,
        message: `${celeb.stageName} is currently offline for calls.`,
      };
    }

    const roomName = `celeb-${body.mode}-${uuid().slice(0, 8)}`;
    const session = {
      id: uuid(),
      type: (body.mode === 'video' ? 'CELEBRITY_VIDEO' : 'CELEBRITY_AUDIO') as
        | 'CELEBRITY_AUDIO'
        | 'CELEBRITY_VIDEO',
      callerId: user.id,
      callerName: user.name,
      calleeId: celeb.userId,
      calleeName: celeb.stageName,
      roomName,
      status: 'RINGING' as const,
      startedAt: new Date().toISOString(),
    };
    this.store.callSessions.unshift(session);

    return {
      success: true,
      session,
      rtc: {
        provider: 'livekit',
        url: process.env.LIVEKIT_URL || 'wss://demo.livekit.local',
        roomName,
        token: `dev-livekit-token-${roomName}-${user.id}`,
      },
    };
  }

  @Post(':id/end')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  endCall(@Param('id') id: string) {
    const session = this.store.callSessions.find((s) => s.id === id);
    if (!session) throw new NotFoundException('Call session not found');
    session.status = 'ENDED';
    session.endedAt = new Date().toISOString();
    return { success: true, session };
  }

  @Post('block')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  blockUser(@Req() req: any, @Body() body: { targetUserId: string }) {
    this.store.blockedPairs.add(`${req.user.sub}:${body.targetUserId}`);
    return { success: true, message: 'User blocked from future random matches.' };
  }

  @Get('history')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  history(@Req() req: any) {
    return this.store.callSessions.filter(
      (s) => s.callerId === req.user.sub || s.calleeId === req.user.sub,
    );
  }
}
