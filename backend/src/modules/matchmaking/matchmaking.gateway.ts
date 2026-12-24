import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { v4 as uuid } from 'uuid';
import { InMemoryStore } from '../store/in-memory.store';

interface QueuedUser {
  userId: string;
  userName: string;
  socketId: string;
  joinedAt: string;
}

@WebSocketGateway({ cors: { origin: '*' } })
export class MatchmakingGateway implements OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private queue: QueuedUser[] = [];

  constructor(private readonly store: InMemoryStore) {}

  handleDisconnect(client: Socket) {
    this.queue = this.queue.filter((q) => q.socketId !== client.id);
    this.broadcastQueueStatus();
  }

  @SubscribeMessage('match:join')
  handleJoinMatch(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string; userName: string },
  ) {
    // Avoid duplicates in queue
    this.queue = this.queue.filter((q) => q.userId !== payload.userId);

    const partnerIndex = this.queue.findIndex((candidate) => {
      const key1 = `${payload.userId}:${candidate.userId}`;
      const key2 = `${candidate.userId}:${payload.userId}`;
      return !this.store.blockedPairs.has(key1) && !this.store.blockedPairs.has(key2);
    });

    if (partnerIndex >= 0) {
      const partner = this.queue.splice(partnerIndex, 1)[0];
      const roomName = `random-${uuid().slice(0, 8)}`;

      this.store.callSessions.unshift({
        id: uuid(),
        type: 'RANDOM_FRIEND',
        callerId: payload.userId,
        callerName: payload.userName,
        calleeId: partner.userId,
        calleeName: partner.userName,
        roomName,
        status: 'CONNECTED',
        startedAt: new Date().toISOString(),
      });

      this.server.to(client.id).emit('match:found', {
        roomName,
        partnerName: partner.userName,
        partnerId: partner.userId,
      });
      this.server.to(partner.socketId).emit('match:found', {
        roomName,
        partnerName: payload.userName,
        partnerId: payload.userId,
      });
    } else {
      this.queue.push({
        userId: payload.userId,
        userName: payload.userName,
        socketId: client.id,
        joinedAt: new Date().toISOString(),
      });
      client.emit('match:waiting', { queueSize: this.queue.length });
    }
    this.broadcastQueueStatus();
  }

  @SubscribeMessage('match:leave')
  handleLeaveMatch(@ConnectedSocket() client: Socket) {
    this.queue = this.queue.filter((q) => q.socketId !== client.id);
    client.emit('match:left', { ok: true });
    this.broadcastQueueStatus();
  }

  @SubscribeMessage('support:message')
  handleSupportMessage(
    @MessageBody()
    payload: { ticketId: string; senderId: string; senderName: string; senderRole: any; body: string },
  ) {
    const ticket = this.store.supportTickets.find((t) => t.id === payload.ticketId);
    if (!ticket) return;
    const message = {
      id: uuid(),
      ticketId: ticket.id,
      senderId: payload.senderId,
      senderName: payload.senderName,
      senderRole: payload.senderRole,
      body: payload.body,
      createdAt: new Date().toISOString(),
    };
    ticket.messages.push(message);
    this.server.emit(`support:ticket:${ticket.id}`, message);
  }

  private broadcastQueueStatus() {
    this.server.emit('match:queue-status', {
      waitingCount: this.queue.length,
      onlineUsers: this.store.users.filter((u) => u.isOnline).length,
    });
  }
}
