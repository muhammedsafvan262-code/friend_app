import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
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

@ApiTags('Customer Care Support')
@Controller('support')
export class SupportController {
  constructor(private readonly store: InMemoryStore) {}

  @Get('tickets')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  listTickets(@Req() req: any) {
    if (
      req.user.role === UserRole.CUSTOMER_CARE ||
      req.user.role === UserRole.SUPER_ADMIN
    ) {
      return this.store.supportTickets;
    }
    return this.store.supportTickets.filter((t) => t.requesterId === req.user.sub);
  }

  @Post('tickets')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  createTicket(
    @Req() req: any,
    @Body() body: { subject: string; channel: 'text' | 'audio'; initialMessage?: string },
  ) {
    const ticketId = `ticket-${uuid().slice(0, 6)}`;
    const now = new Date().toISOString();
    const ticket = {
      id: ticketId,
      requesterId: req.user.sub,
      requesterName: req.user.name,
      requesterRole: req.user.role,
      subject: body.subject || 'General Support Request',
      channel: body.channel || 'text',
      status: 'OPEN' as const,
      createdAt: now,
      messages: [
        {
          id: uuid(),
          ticketId,
          senderId: req.user.sub,
          senderName: req.user.name,
          senderRole: req.user.role,
          body:
            body.initialMessage ||
            (body.channel === 'audio'
              ? 'Started an audio call request to Customer Care.'
              : 'Started a support chat.'),
          createdAt: now,
        },
      ],
    };
    this.store.supportTickets.unshift(ticket);

    if (body.channel === 'audio') {
      this.store.callSessions.unshift({
        id: uuid(),
        type: 'SUPPORT_AUDIO',
        callerId: req.user.sub,
        callerName: req.user.name,
        calleeName: 'Customer Care Desk',
        roomName: `support-${ticketId}`,
        status: 'RINGING',
        startedAt: now,
      });
    }

    return {
      success: true,
      ticket,
      rtc:
        body.channel === 'audio'
          ? {
              provider: 'livekit',
              roomName: `support-${ticketId}`,
              token: `dev-support-token-${ticketId}`,
            }
          : null,
    };
  }

  @Post('tickets/:id/messages')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  sendMessage(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { body: string },
  ) {
    const ticket = this.store.supportTickets.find((t) => t.id === id);
    if (!ticket) throw new NotFoundException('Support ticket not found');

    const msg = {
      id: uuid(),
      ticketId: ticket.id,
      senderId: req.user.sub,
      senderName: req.user.name,
      senderRole: req.user.role,
      body: body.body,
      createdAt: new Date().toISOString(),
    };
    ticket.messages.push(msg);
    if (
      req.user.role === UserRole.CUSTOMER_CARE &&
      ticket.status === 'OPEN'
    ) {
      ticket.status = 'ASSIGNED';
      ticket.agentId = req.user.sub;
    }
    return { success: true, message: msg };
  }

  @Patch('tickets/:id/status')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER_CARE, UserRole.SUPER_ADMIN)
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: 'OPEN' | 'ASSIGNED' | 'RESOLVED' | 'ESCALATED' },
  ) {
    const ticket = this.store.supportTickets.find((t) => t.id === id);
    if (!ticket) throw new NotFoundException('Support ticket not found');
    ticket.status = body.status;
    return { success: true, ticket };
  }
}
