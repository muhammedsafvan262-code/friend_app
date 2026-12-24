import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard, RolesGuard } from './common/auth.guard';
import { AdminController } from './modules/admin/admin.controller';
import { AuthController } from './modules/auth/auth.controller';
import { CallsController } from './modules/calls/calls.controller';
import { CelebritiesController } from './modules/celebrities/celebrities.controller';
import { EventsController } from './modules/events/events.controller';
import { MatchmakingGateway } from './modules/matchmaking/matchmaking.gateway';
import { InMemoryStore } from './modules/store/in-memory.store';
import { SupportController } from './modules/support/support.controller';

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'change-this-in-production-friends-connect-secret',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [
    AuthController,
    CallsController,
    EventsController,
    CelebritiesController,
    SupportController,
    AdminController,
  ],
  providers: [InMemoryStore, JwtAuthGuard, RolesGuard, MatchmakingGateway],
})
export class AppModule {}
