import { Injectable } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import { AccountStatus, UserRole } from '../../common/roles';

export interface UserEntity {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  status: AccountStatus;
  city: string;
  latitude: number;
  longitude: number;
  isPremium: boolean;
  premiumUntil?: string;
  isOnline: boolean;
  dailyRandomCallLimit: number;
  randomCallsToday: number;
  createdAt: string;
}

export interface CelebrityMediaEntity {
  id: string;
  celebrityId: string;
  mediaType: 'photo' | 'video';
  url: string;
  caption: string;
  createdAt: string;
}

export interface CelebrityProfileEntity {
  id: string;
  userId: string;
  stageName: string;
  category: string;
  bio: string;
  isVerified: boolean;
  isAvailableForCalls: boolean;
  audioEnabled: boolean;
  videoEnabled: boolean;
  rating: number;
  avatarUrl: string;
  media: CelebrityMediaEntity[];
}

export interface OrganizationProfileEntity {
  id: string;
  userId: string;
  companyName: string;
  city: string;
  isVerified: boolean;
}

export interface TicketTierEntity {
  id: string;
  name: string;
  priceInr: number;
  capacity: number;
  bookedCount: number;
}

export interface EventEntity {
  id: string;
  orgId: string;
  orgName: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  city: string;
  latitude: number;
  longitude: number;
  bannerUrl: string;
  startsAt: string;
  status: 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'CANCELLED';
  tiers: TicketTierEntity[];
}

export interface TicketBookingEntity {
  id: string;
  userId: string;
  userName: string;
  eventId: string;
  eventTitle: string;
  tierId: string;
  tierName: string;
  quantity: number;
  totalInr: number;
  qrCodeData: string;
  status: string;
  createdAt: string;
}

export interface SubscriptionPlanEntity {
  id: string;
  name: string;
  durationDays: number;
  priceInr: number;
  features: string[];
}

export interface CallSessionEntity {
  id: string;
  type: 'RANDOM_FRIEND' | 'CELEBRITY_AUDIO' | 'CELEBRITY_VIDEO' | 'SUPPORT_AUDIO';
  callerId: string;
  callerName: string;
  calleeId?: string;
  calleeName?: string;
  roomName: string;
  status: 'RINGING' | 'CONNECTED' | 'ENDED' | 'MISSED' | 'REJECTED';
  startedAt: string;
  endedAt?: string;
}

export interface SupportMessageEntity {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt: string;
}

export interface SupportTicketEntity {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterRole: UserRole;
  agentId?: string;
  subject: string;
  channel: 'text' | 'audio';
  status: 'OPEN' | 'ASSIGNED' | 'RESOLVED' | 'ESCALATED';
  createdAt: string;
  messages: SupportMessageEntity[];
}

export interface RestrictionLogEntity {
  id: string;
  userId: string;
  adminId: string;
  actionType: 'BLOCK' | 'RESTRICT' | 'SUSPEND' | 'UNBLOCK';
  reason: string;
  createdAt: string;
}

@Injectable()
export class InMemoryStore {
  users: UserEntity[] = [];
  celebrities: CelebrityProfileEntity[] = [];
  organizations: OrganizationProfileEntity[] = [];
  events: EventEntity[] = [];
  bookings: TicketBookingEntity[] = [];
  plans: SubscriptionPlanEntity[] = [];
  callSessions: CallSessionEntity[] = [];
  supportTickets: SupportTicketEntity[] = [];
  restrictions: RestrictionLogEntity[] = [];
  otpCodes = new Map<string, string>();
  blockedPairs = new Set<string>();

  constructor() {
    this.seed();
  }

  private seed() {
    const now = new Date().toISOString();

    const normalUser1: UserEntity = {
      id: 'user-normal-1',
      phone: '+919876543210',
      name: 'Arjun Menon',
      role: UserRole.NORMAL_USER,
      status: AccountStatus.ACTIVE,
      city: 'Kochi',
      latitude: 9.9312,
      longitude: 76.2673,
      isPremium: false,
      isOnline: true,
      dailyRandomCallLimit: 20,
      randomCallsToday: 2,
      createdAt: now,
    };

    const normalUser2: UserEntity = {
      id: 'user-normal-2',
      phone: '+919876543211',
      name: 'Meera Nair',
      role: UserRole.NORMAL_USER,
      status: AccountStatus.ACTIVE,
      city: 'Kozhikode',
      latitude: 11.2588,
      longitude: 75.7804,
      isPremium: true,
      premiumUntil: new Date(Date.now() + 30 * 86400_000).toISOString(),
      isOnline: true,
      dailyRandomCallLimit: 50,
      randomCallsToday: 4,
      createdAt: now,
    };

    const orgUser: UserEntity = {
      id: 'user-org-1',
      phone: '+919800000001',
      name: 'Malabar Events Pvt Ltd',
      role: UserRole.ORGANIZATION,
      status: AccountStatus.ACTIVE,
      city: 'Kochi',
      latitude: 9.9312,
      longitude: 76.2673,
      isPremium: true,
      isOnline: true,
      dailyRandomCallLimit: 0,
      randomCallsToday: 0,
      createdAt: now,
    };

    const celebUser1: UserEntity = {
      id: 'user-celeb-1',
      phone: '+919811111111',
      name: 'Riya Varma',
      role: UserRole.CELEBRITY,
      status: AccountStatus.ACTIVE,
      city: 'Kochi',
      latitude: 9.9312,
      longitude: 76.2673,
      isPremium: true,
      isOnline: true,
      dailyRandomCallLimit: 0,
      randomCallsToday: 0,
      createdAt: now,
    };

    const celebUser2: UserEntity = {
      id: 'user-celeb-2',
      phone: '+919811111112',
      name: 'Karthik Raj',
      role: UserRole.CELEBRITY,
      status: AccountStatus.ACTIVE,
      city: 'Thiruvananthapuram',
      latitude: 8.5241,
      longitude: 76.9366,
      isPremium: true,
      isOnline: true,
      dailyRandomCallLimit: 0,
      randomCallsToday: 0,
      createdAt: now,
    };

    const supportUser: UserEntity = {
      id: 'user-support-1',
      phone: '+919822222222',
      name: 'Sneha (Customer Care)',
      role: UserRole.CUSTOMER_CARE,
      status: AccountStatus.ACTIVE,
      city: 'Kochi',
      latitude: 9.9312,
      longitude: 76.2673,
      isPremium: false,
      isOnline: true,
      dailyRandomCallLimit: 0,
      randomCallsToday: 0,
      createdAt: now,
    };

    const adminUser: UserEntity = {
      id: 'user-admin-1',
      phone: '+919833333333',
      name: 'Super Admin',
      role: UserRole.SUPER_ADMIN,
      status: AccountStatus.ACTIVE,
      city: 'Kochi',
      latitude: 9.9312,
      longitude: 76.2673,
      isPremium: true,
      isOnline: true,
      dailyRandomCallLimit: 0,
      randomCallsToday: 0,
      createdAt: now,
    };

    this.users = [
      normalUser1,
      normalUser2,
      orgUser,
      celebUser1,
      celebUser2,
      supportUser,
      adminUser,
    ];

    const org1: OrganizationProfileEntity = {
      id: 'org-1',
      userId: orgUser.id,
      companyName: 'Malabar Events Pvt Ltd',
      city: 'Kochi',
      isVerified: true,
    };
    this.organizations = [org1];

    this.celebrities = [
      {
        id: 'celeb-1',
        userId: celebUser1.id,
        stageName: 'Riya Varma',
        category: 'Singer & Actor',
        bio: 'Playback singer & indie filmmaker from Kochi. Available for premium audio/video hangouts!',
        isVerified: true,
        isAvailableForCalls: true,
        audioEnabled: true,
        videoEnabled: true,
        rating: 4.9,
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
        media: [
          {
            id: uuid(),
            celebrityId: 'celeb-1',
            mediaType: 'photo',
            url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800',
            caption: 'Studio rehearsal before the Kochi live show',
            createdAt: now,
          },
          {
            id: uuid(),
            celebrityId: 'celeb-1',
            mediaType: 'video',
            url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800',
            caption: 'Backstage teaser clip — Live Acoustic Night',
            createdAt: now,
          },
        ],
      },
      {
        id: 'celeb-2',
        userId: celebUser2.id,
        stageName: 'Karthik Raj',
        category: 'Creator & Comedian',
        bio: 'Stand-up comedian & travel vlogger. Let’s talk movies, road trips & comedy.',
        isVerified: true,
        isAvailableForCalls: true,
        audioEnabled: true,
        videoEnabled: true,
        rating: 4.7,
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        media: [
          {
            id: uuid(),
            celebrityId: 'celeb-2',
            mediaType: 'photo',
            url: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800',
            caption: 'Sold out Trivandrum comedy special!',
            createdAt: now,
          },
        ],
      },
    ];

    this.events = [
      {
        id: 'event-1',
        orgId: org1.id,
        orgName: org1.companyName,
        title: 'Kochi Sunset Music Festival 2026',
        description: 'Live indie bands, food trucks, and waterfront acoustic sessions at Marine Drive.',
        category: 'Music',
        venue: 'Marine Drive Ground',
        city: 'Kochi',
        latitude: 9.9679,
        longitude: 76.2775,
        bannerUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=900',
        startsAt: new Date(Date.now() + 7 * 86400_000).toISOString(),
        status: 'PUBLISHED',
        tiers: [
          { id: 'tier-1a', name: 'General Pass', priceInr: 499, capacity: 500, bookedCount: 184 },
          { id: 'tier-1b', name: 'VIP Front Stage', priceInr: 1499, capacity: 100, bookedCount: 42 },
        ],
      },
      {
        id: 'event-2',
        orgId: org1.id,
        orgName: org1.companyName,
        title: 'Kozhikode Food & Creators Meetup',
        description: 'Meet local food vloggers, enjoy coastal cuisine stalls & live open-mic sets.',
        category: 'Meetup',
        venue: 'Beach Road Arena',
        city: 'Kozhikode',
        latitude: 11.2588,
        longitude: 75.7704,
        bannerUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900',
        startsAt: new Date(Date.now() + 14 * 86400_000).toISOString(),
        status: 'PUBLISHED',
        tiers: [
          { id: 'tier-2a', name: 'Standard Entry', priceInr: 299, capacity: 300, bookedCount: 95 },
        ],
      },
      {
        id: 'event-3',
        orgId: org1.id,
        orgName: org1.companyName,
        title: 'Trivandrum Tech & Startup Mixer',
        description: 'Evening networking with founders, developers, and investors from Technopark.',
        category: 'Networking',
        venue: 'Technopark Club House',
        city: 'Thiruvananthapuram',
        latitude: 8.5581,
        longitude: 76.8815,
        bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900',
        startsAt: new Date(Date.now() + 21 * 86400_000).toISOString(),
        status: 'PUBLISHED',
        tiers: [
          { id: 'tier-3a', name: 'Delegate Pass', priceInr: 799, capacity: 200, bookedCount: 61 },
        ],
      },
    ];

    this.plans = [
      {
        id: 'plan-monthly',
        name: 'Celebrity Connect Monthly',
        durationDays: 30,
        priceInr: 499,
        features: [
          'Audio & Video calls to verified celebrities',
          'Unlimited Random Friend audio connects',
          'Priority event ticket access',
          '24/7 Priority Customer Care',
        ],
      },
      {
        id: 'plan-quarterly',
        name: 'Celebrity VIP Quarterly',
        durationDays: 90,
        priceInr: 1199,
        features: [
          'Everything in Monthly plan',
          'Save 20% on celebrity calls access',
          'Early-bird event discounts',
          'Verified VIP profile badge',
        ],
      },
    ];

    this.supportTickets = [
      {
        id: 'ticket-1',
        requesterId: normalUser1.id,
        requesterName: normalUser1.name,
        requesterRole: UserRole.NORMAL_USER,
        subject: 'Question about Kochi event QR ticket',
        channel: 'text',
        status: 'OPEN',
        createdAt: now,
        messages: [
          {
            id: uuid(),
            ticketId: 'ticket-1',
            senderId: normalUser1.id,
            senderName: normalUser1.name,
            senderRole: UserRole.NORMAL_USER,
            body: 'Hi, can I transfer my event ticket QR to a friend?',
            createdAt: now,
          },
        ],
      },
      {
        id: 'ticket-2',
        requesterId: celebUser1.id,
        requesterName: celebUser1.name,
        requesterRole: UserRole.CELEBRITY,
        subject: 'Need help updating call schedule',
        channel: 'audio',
        status: 'OPEN',
        createdAt: now,
        messages: [
          {
            id: uuid(),
            ticketId: 'ticket-2',
            senderId: celebUser1.id,
            senderName: celebUser1.name,
            senderRole: UserRole.CELEBRITY,
            body: 'Requested an audio support call regarding call timings.',
            createdAt: now,
          },
        ],
      },
    ];
  }

  getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
  }
}
