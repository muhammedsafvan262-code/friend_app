import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { v4 as uuid } from 'uuid';
import { JwtAuthGuard, RolesGuard } from '../../common/auth.guard';
import { Roles, UserRole } from '../../common/roles';
import { InMemoryStore } from '../store/in-memory.store';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly store: InMemoryStore) {}

  @Get()
  listEvents(
    @Query('city') city?: string,
    @Query('lat') lat?: string,
    @Query('lng') lng?: string,
    @Query('radiusKm') radiusKm?: string,
  ) {
    const userLat = lat ? Number(lat) : 9.9312;
    const userLng = lng ? Number(lng) : 76.2673;
    const maxRadius = radiusKm ? Number(radiusKm) : 500;

    return this.store.events
      .filter((e) => e.status === 'PUBLISHED')
      .filter((e) => (!city || city === 'All' ? true : e.city.toLowerCase() === city.toLowerCase()))
      .map((e) => ({
        ...e,
        distanceKm: this.store.getDistanceKm(userLat, userLng, e.latitude, e.longitude),
      }))
      .filter((e) => e.distanceKm <= maxRadius)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ORGANIZATION, UserRole.SUPER_ADMIN)
  createEvent(
    @Req() req: any,
    @Body()
    body: {
      title: string;
      description: string;
      category: string;
      venue: string;
      city: string;
      latitude?: number;
      longitude?: number;
      startsAt: string;
      bannerUrl?: string;
      tiers: { name: string; priceInr: number; capacity: number }[];
    },
  ) {
    const org = this.store.organizations.find((o) => o.userId === req.user.sub);
    const cityCoords: Record<string, [number, number]> = {
      Kochi: [9.9312, 76.2673],
      Kozhikode: [11.2588, 75.7804],
      Thiruvananthapuram: [8.5241, 76.9366],
      Thrissur: [10.5276, 76.2144],
      Bengaluru: [12.9716, 77.5946],
    };
    const [defaultLat, defaultLng] = cityCoords[body.city] || [9.9312, 76.2673];

    const event = {
      id: `event-${uuid().slice(0, 6)}`,
      orgId: org?.id || req.user.sub,
      orgName: org?.companyName || req.user.name,
      title: body.title,
      description: body.description,
      category: body.category || 'Music',
      venue: body.venue,
      city: body.city,
      latitude: body.latitude ?? defaultLat,
      longitude: body.longitude ?? defaultLng,
      bannerUrl:
        body.bannerUrl ||
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900',
      startsAt: body.startsAt || new Date(Date.now() + 10 * 86400_000).toISOString(),
      status: 'PUBLISHED' as const,
      tiers: (body.tiers || [{ name: 'General', priceInr: 499, capacity: 100 }]).map((t) => ({
        id: `tier-${uuid().slice(0, 6)}`,
        name: t.name,
        priceInr: Number(t.priceInr),
        capacity: Number(t.capacity),
        bookedCount: 0,
      })),
    };
    this.store.events.unshift(event);
    return { success: true, event };
  }

  @Post(':id/book')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  bookTicket(
    @Req() req: any,
    @Param('id') eventId: string,
    @Body() body: { tierId: string; quantity: number },
  ) {
    const event = this.store.events.find((e) => e.id === eventId);
    if (!event) throw new NotFoundException('Event not found');

    const tier = event.tiers.find((t) => t.id === body.tierId);
    if (!tier) throw new NotFoundException('Ticket tier not found');

    const qty = Math.max(1, Number(body.quantity || 1));
    if (tier.bookedCount + qty > tier.capacity) {
      throw new BadRequestException('Not enough tickets left in this tier');
    }

    tier.bookedCount += qty;
    const booking = {
      id: `bk-${uuid().slice(0, 8)}`,
      userId: req.user.sub,
      userName: req.user.name,
      eventId: event.id,
      eventTitle: event.title,
      tierId: tier.id,
      tierName: tier.name,
      quantity: qty,
      totalInr: qty * tier.priceInr,
      qrCodeData: `FC-TKT-${event.id.toUpperCase()}-${uuid().slice(0, 6).toUpperCase()}`,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };
    this.store.bookings.unshift(booking);
    return { success: true, booking };
  }

  @Get('bookings/mine')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  myBookings(@Req() req: any) {
    return this.store.bookings.filter((b) => b.userId === req.user.sub);
  }

  @Get('bookings/all')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ORGANIZATION, UserRole.SUPER_ADMIN)
  allBookings() {
    return this.store.bookings;
  }
}
