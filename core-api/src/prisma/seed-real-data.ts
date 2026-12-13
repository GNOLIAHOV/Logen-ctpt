/**
 * Script nạp dữ liệu thực tế cho hệ thống 2 nhà trọ (14B8 & 14B9 Ngô Tất Tố):
 * - Nhà 01 (NHA-01): 14B8 Ngô Tất Tố — 9 phòng trọ (5 trống, 1 sắp xong bảo trì 01/01/2027, 3 đang thuê)
 * - Nhà 02 (NHA-02): 14B9 Ngô Tất Tố — 1 mặt bằng trống (MB-14B9) + 5 phòng trọ (1 trống P101-B9 + 4 đang thuê)
 * - Đơn giá thống nhất: Điện 4.000 đ/kWh, Nước 25.000 đ/m³, Phí dịch vụ 0 đ.
 * - Bảo toàn bảng admins và system_settings; xóa sạch dữ liệu vận hành cũ rồi nạp lại idempotent.
 *
 * Chạy cục bộ bằng: npx tsx src/prisma/seed-real-data.ts
 */
import 'dotenv/config';
import {
  BookingStatus,
  PrismaClient,
  PropertyStatus,
  PropertyType,
} from '../generated/prisma/client.js';
import { createPgAdapter } from './pg-adapter.js';

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

const RENTED_ROOM_IMAGES = [
  'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1000&q=80',
];

const ADDR_14B8 = '14B8 Ngô Tất Tố, Phường Thạnh Mỹ Tây, TP.HCM';
const ADDR_14B9 = '14B9 Ngô Tất Tố, Phường Thạnh Mỹ Tây, TP.HCM';

interface RealPropertySeed {
  houseKey: 'B8' | 'B9';
  code: string;
  name: string;
  type: PropertyType;
  address: string;
  area: number;
  monthlyRent: number;
  deposit: number;
  status: PropertyStatus;
  availableFrom?: Date;
  description: string;
  images: string[];
  tenantName?: string;
  tenantPhone?: string;
  tenantCitizenId?: string;
  leaseStartDate?: Date;
  leaseEndDate?: Date;
  depositPaid?: number;
  tenantCount?: number;
  vehicleCount?: number;
  rentalNotes?: string;
}

const REAL_PROPERTIES: RealPropertySeed[] = [
  // ───────────── NHÀ 14B8 (9 PHÒNG TRỌ: 5 TRỐNG, 1 BẢO TRÌ SẮP TRỐNG, 3 ĐANG THUÊ) ─────────────
  {
    houseKey: 'B8',
    code: 'P101-B8',
    name: 'Phòng gác lửng đủ nội thất (14B8)',
    type: PropertyType.ROOM,
    address: ADDR_14B8,
    area: 26,
    monthlyRent: 4_000_000,
    deposit: 4_000_000,
    status: PropertyStatus.AVAILABLE,
    description:
      'Phòng gác lửng 26 m² tại 14B8 Ngô Tất Tố. Có sẵn nệm trên gác, bồn rửa chén, tủ lạnh, tủ áo trắng, bộ bàn ghế gỗ, cửa sổ thoáng và WC riêng dưới gác.',
    images: [
      '/images/real/p101-b8-1.webp',
      '/images/real/p101-b8-2.webp',
      '/images/real/p101-b8-3.webp',
      '/images/real/p101-b8-4.webp',
    ],
  },
  {
    houseKey: 'B8',
    code: 'P201-B8',
    name: 'Phòng 2 gian ban công lớn thoáng sáng (14B8)',
    type: PropertyType.ROOM,
    address: ADDR_14B8,
    area: 34,
    monthlyRent: 5_000_000,
    deposit: 5_000_000,
    status: PropertyStatus.AVAILABLE,
    description:
      'Phòng 2 gian rộng 34 m² tại 14B8 Ngô Tất Tố, sàn giả gỗ, ban công trước rộng thoáng nhiều ánh sáng. Trang bị máy lạnh, tủ quần áo có gương, tủ locker, bàn, bồn rửa chén và WC khép kín.',
    images: [
      '/images/real/p201-b8-1.webp',
      '/images/real/p201-b8-2.webp',
      '/images/real/p201-b8-3.webp',
      '/images/real/p201-b8-4.webp',
      '/images/real/p201-b8-5.webp',
      '/images/real/p201-b8-6.webp',
    ],
  },
  {
    houseKey: 'B8',
    code: 'P202-B8',
    name: 'Phòng sàn gỗ ban công sau có máy giặt riêng (14B8)',
    type: PropertyType.ROOM,
    address: ADDR_14B8,
    area: 24,
    monthlyRent: 4_500_000,
    deposit: 4_500_000,
    status: PropertyStatus.AVAILABLE,
    description:
      'Phòng 24 m² tại 14B8 Ngô Tất Tố, sàn giả gỗ, cửa sổ lớn. Có sẵn giường gỗ, tủ quần áo, tủ locker, máy lạnh, bàn làm việc, WC riêng và ban công sau đặt máy giặt riêng kèm bồn rửa inox.',
    images: [
      '/images/real/p202-b8-1.webp',
      '/images/real/p202-b8-2.webp',
      '/images/real/p202-b8-3.webp',
    ],
  },
  {
    houseKey: 'B8',
    code: 'P203-B8',
    name: 'Phòng full nội thất cửa sổ thoáng (14B8)',
    type: PropertyType.ROOM,
    address: ADDR_14B8,
    area: 24,
    monthlyRent: 4_600_000,
    deposit: 4_600_000,
    status: PropertyStatus.AVAILABLE,
    description:
      'Phòng 24 m² đầy đủ nội thất tại 14B8 Ngô Tất Tố, cửa sổ rèm che sáng, có sẵn giường nệm, tủ quần áo, bộ bàn ghế tiếp khách, máy lạnh, quạt trần, tủ lạnh và WC khép kín.',
    images: [
      '/images/real/p203-b8-1.webp',
      '/images/real/p203-b8-2.webp',
      '/images/real/p203-b8-3.webp',
      '/images/real/p203-b8-4.webp',
    ],
  },
  {
    houseKey: 'B8',
    code: 'P301-B8',
    name: 'Phòng rộng đủ nội thất có kệ bếp & máy nước nóng (14B8)',
    type: PropertyType.ROOM,
    address: ADDR_14B8,
    area: 28,
    monthlyRent: 5_000_000,
    deposit: 5_000_000,
    status: PropertyStatus.AVAILABLE,
    description:
      'Phòng 28 m² tại 14B8 Ngô Tất Tố, cửa sổ song sắt rèm che sáng. Trang bị sẵn máy lạnh, tủ lạnh, tủ quần áo, nệm lớn, kệ bếp có bồn rửa và WC riêng có máy nước nóng.',
    images: [
      '/images/real/p301-b8-1.webp',
      '/images/real/p301-b8-2.webp',
      '/images/real/p301-b8-3.webp',
    ],
  },
  {
    houseKey: 'B8',
    code: 'P401-B8',
    name: 'Phòng sân thượng mái che rộng thoáng (14B8)',
    type: PropertyType.ROOM,
    address: ADDR_14B8,
    area: 38,
    monthlyRent: 6_000_000,
    deposit: 6_000_000,
    status: PropertyStatus.SOON_TO_BE_AVAILABLE,
    availableFrom: new Date('2027-01-01'),
    description:
      'Phòng lầu trên rộng 38 m² kèm sân thượng có mái che rộng rãi, thoáng mát tại 14B8 Ngô Tất Tố. Có sẵn máy lạnh, tủ lạnh, tủ quần áo, giường tầng sắt, bộ bàn ghế sân thượng, bồn rửa ngoài trời và WC riêng.',
    images: [
      '/images/real/p401-b8-1.webp',
      '/images/real/p401-b8-2.webp',
      '/images/real/p401-b8-3.webp',
      '/images/real/p401-b8-4.webp',
      '/images/real/p401-b8-5.webp',
    ],
    rentalNotes:
      'Phòng đang bảo trì, dự kiến hoàn tất hết tháng 12/2026 và sẵn sàng bàn giao từ 01/01/2027.',
  },
  {
    houseKey: 'B8',
    code: 'P102-B8',
    name: 'Phòng lầu 1 tiêu chuẩn (102 - 14B8)',
    type: PropertyType.ROOM,
    address: ADDR_14B8,
    area: 22,
    monthlyRent: 3_800_000,
    deposit: 3_800_000,
    status: PropertyStatus.RENTED,
    description:
      'Phòng lầu 1 tại 14B8 Ngô Tất Tố, đầy đủ máy lạnh, tủ áo, giường nệm và WC riêng khép kín.',
    images: [RENTED_ROOM_IMAGES[0]],
    tenantName: 'Nguyễn Minh Tuấn',
    tenantPhone: '0908112233',
    tenantCitizenId: '079098004512',
    leaseStartDate: new Date('2026-04-01'),
    leaseEndDate: new Date('2027-04-01'),
    depositPaid: 3_800_000,
    tenantCount: 1,
    vehicleCount: 1,
    rentalNotes: 'Hợp đồng 12 tháng, đóng tiền phòng ngày 01 hàng tháng.',
  },
  {
    houseKey: 'B8',
    code: 'P103-B8',
    name: 'Phòng lầu 1 cửa sổ thoáng (103 - 14B8)',
    type: PropertyType.ROOM,
    address: ADDR_14B8,
    area: 25,
    monthlyRent: 4_200_000,
    deposit: 4_200_000,
    status: PropertyStatus.RENTED,
    description:
      'Phòng lầu 1 tại 14B8 Ngô Tất Tố, cửa sổ sáng, có máy lạnh, tủ lạnh và WC khép kín.',
    images: [RENTED_ROOM_IMAGES[1]],
    tenantName: 'Trần Thị Ngọc Ánh',
    tenantPhone: '0912334455',
    tenantCitizenId: '079199012345',
    leaseStartDate: new Date('2026-06-01'),
    leaseEndDate: new Date('2027-06-01'),
    depositPaid: 4_200_000,
    tenantCount: 2,
    vehicleCount: 1,
    rentalNotes: 'Hợp đồng 12 tháng, gửi 1 xe máy tầng trệt.',
  },
  {
    houseKey: 'B8',
    code: 'P302-B8',
    name: 'Phòng lầu 3 yên tĩnh (302 - 14B8)',
    type: PropertyType.ROOM,
    address: ADDR_14B8,
    area: 28,
    monthlyRent: 4_500_000,
    deposit: 4_500_000,
    status: PropertyStatus.RENTED,
    description:
      'Phòng lầu 3 yên tĩnh tại 14B8 Ngô Tất Tố, trang bị máy lạnh, tủ lạnh, tủ quần áo và bếp nhỏ.',
    images: [RENTED_ROOM_IMAGES[2]],
    tenantName: 'Lê Hoàng Nam',
    tenantPhone: '0938556677',
    tenantCitizenId: '079097008911',
    leaseStartDate: new Date('2026-09-01'),
    leaseEndDate: new Date('2027-09-01'),
    depositPaid: 4_500_000,
    tenantCount: 1,
    vehicleCount: 1,
    rentalNotes: 'Hợp đồng 12 tháng, thanh toán chuyển khoản.',
  },

  // ───────────── NHÀ 14B9 (1 MẶT BẰNG + 5 PHÒNG TRỌ) ─────────────
  {
    houseKey: 'B9',
    code: 'MB-14B9',
    name: 'Mặt bằng tầng trệt 14B9',
    type: PropertyType.COMMERCIAL_SPACE,
    address: ADDR_14B9,
    area: 15,
    monthlyRent: 10_000_000,
    deposit: 10_000_000,
    status: PropertyStatus.AVAILABLE,
    description:
      'Mặt bằng tầng trệt 15 m² tại 14B9 Ngô Tất Tố, lối đi riêng mặt hẻm rộng xe hơi vào được. Có cửa sắt và cửa kính riêng, sàn gạch sạch sẽ, nhà vệ sinh khép kín bên trong, phù hợp bán mang đi, làm kho nhỏ hoặc điểm giao dịch.',
    images: [
      '/images/real/mb-14b9-1.webp',
      '/images/real/mb-14b9-2.webp',
      '/images/real/mb-14b9-3.webp',
      '/images/real/mb-14b9-4.webp',
      '/images/real/mb-14b9-5.webp',
      '/images/real/mb-14b9-6.webp',
    ],
  },
  {
    houseKey: 'B9',
    code: 'P101-B9',
    name: 'Phòng full nội thất có bếp riêng & bồn tắm (14B9)',
    type: PropertyType.ROOM,
    address: ADDR_14B9,
    area: 35,
    monthlyRent: 6_000_000,
    deposit: 6_000_000,
    status: PropertyStatus.AVAILABLE,
    description:
      'Phòng rộng 35 m² đầy đủ nội thất tại 14B9 Ngô Tất Tố, sàn giả gỗ, cửa sổ thoáng. Trang bị sẵn giường nệm, tủ quần áo gỗ, sofa, bàn làm việc, máy lạnh, tủ lạnh. Khu bếp tách riêng có bồn rửa, nhà vệ sinh khép kín có bồn tắm và máy nước nóng.',
    images: [
      '/images/real/p101-b9-1.webp',
      '/images/real/p101-b9-2.webp',
      '/images/real/p101-b9-3.webp',
      '/images/real/p101-b9-4.webp',
    ],
  },
  {
    houseKey: 'B9',
    code: 'P102-B9',
    name: 'Phòng lầu 1 tiêu chuẩn (102 - 14B9)',
    type: PropertyType.ROOM,
    address: ADDR_14B9,
    area: 24,
    monthlyRent: 4_200_000,
    deposit: 4_200_000,
    status: PropertyStatus.RENTED,
    description:
      'Phòng lầu 1 tại 14B9 Ngô Tất Tố, trang bị máy lạnh, tủ lạnh, giường nệm và WC riêng.',
    images: [RENTED_ROOM_IMAGES[2]],
    tenantName: 'Ngô Thanh Tùng',
    tenantPhone: '0909223344',
    tenantCitizenId: '079097002198',
    leaseStartDate: new Date('2026-05-01'),
    leaseEndDate: new Date('2027-05-01'),
    depositPaid: 4_200_000,
    tenantCount: 1,
    vehicleCount: 1,
    rentalNotes: 'Hợp đồng 12 tháng.',
  },
  {
    houseKey: 'B9',
    code: 'P201-B9',
    name: 'Phòng lầu 2 ban công thoáng (201 - 14B9)',
    type: PropertyType.ROOM,
    address: ADDR_14B9,
    area: 28,
    monthlyRent: 4_800_000,
    deposit: 4_800_000,
    status: PropertyStatus.RENTED,
    description:
      'Phòng lầu 2 có ban công tại 14B9 Ngô Tất Tố, đầy đủ nội thất, không gian sáng và yên tĩnh.',
    images: [RENTED_ROOM_IMAGES[3]],
    tenantName: 'Lý Thảo Vy',
    tenantPhone: '0918445566',
    tenantCitizenId: '079199006543',
    leaseStartDate: new Date('2026-06-15'),
    leaseEndDate: new Date('2027-06-15'),
    depositPaid: 4_800_000,
    tenantCount: 2,
    vehicleCount: 1,
    rentalNotes: 'Hợp đồng 12 tháng.',
  },
  {
    houseKey: 'B9',
    code: 'P202-B9',
    name: 'Phòng lầu 2 đủ nội thất (202 - 14B9)',
    type: PropertyType.ROOM,
    address: ADDR_14B9,
    area: 26,
    monthlyRent: 4_500_000,
    deposit: 4_500_000,
    status: PropertyStatus.RENTED,
    description:
      'Phòng lầu 2 tại 14B9 Ngô Tất Tố, có sẵn máy lạnh, tủ áo, bàn làm việc và WC khép kín.',
    images: [RENTED_ROOM_IMAGES[4]],
    tenantName: 'Đỗ Hải Đăng',
    tenantPhone: '0937667788',
    tenantCitizenId: '079095003987',
    leaseStartDate: new Date('2026-08-01'),
    leaseEndDate: new Date('2027-08-01'),
    depositPaid: 4_500_000,
    tenantCount: 1,
    vehicleCount: 1,
    rentalNotes: 'Hợp đồng 12 tháng.',
  },
  {
    houseKey: 'B9',
    code: 'P301-B9',
    name: 'Phòng lầu 3 cửa sổ lớn (301 - 14B9)',
    type: PropertyType.ROOM,
    address: ADDR_14B9,
    area: 32,
    monthlyRent: 5_500_000,
    deposit: 5_500_000,
    status: PropertyStatus.RENTED,
    description:
      'Phòng rộng lầu 3 tại 14B9 Ngô Tất Tố, cửa sổ lớn đón gió, đủ nội thất cao cấp và bếp riêng.',
    images: [RENTED_ROOM_IMAGES[5]],
    tenantName: 'Trương Mỹ Duyên',
    tenantPhone: '0975334455',
    tenantCitizenId: '079198007123',
    leaseStartDate: new Date('2026-09-15'),
    leaseEndDate: new Date('2027-09-15'),
    depositPaid: 5_500_000,
    tenantCount: 2,
    vehicleCount: 2,
    rentalNotes: 'Hợp đồng 12 tháng.',
  },
];

async function main(): Promise<void> {
  const prisma = new PrismaClient({
    adapter: createPgAdapter(requireEnv('DATABASE_URL')),
  });

  try {
    await prisma.$transaction(async (tx) => {
      await tx.systemSetting.upsert({
        where: { id: 'default' },
        update: {},
        create: { id: 'default' },
      });

      await tx.billing.deleteMany({});
      await tx.bookingRequest.deleteMany({});
      await tx.property.deleteMany({});
      await tx.house.deleteMany({});

      const houseB8 = await tx.house.create({
        data: {
          code: 'NHA-01',
          name: 'Tòa Nhà 14B8 Ngô Tất Tố',
          address: ADDR_14B8,
          defaultElectricityRate: 4000,
          defaultWaterRate: 25000,
          defaultServiceFee: 0,
          description:
            'Nhà trọ 14B8 Ngô Tất Tố gồm 9 phòng trọ, khóa vân tay 2 lớp, điện 4.000 đ/kWh, nước 25.000 đ/m³, miễn phí dịch vụ.',
        },
      });

      const houseB9 = await tx.house.create({
        data: {
          code: 'NHA-02',
          name: 'Tòa Nhà 14B9 Ngô Tất Tố',
          address: ADDR_14B9,
          defaultElectricityRate: 4000,
          defaultWaterRate: 25000,
          defaultServiceFee: 0,
          description:
            'Nhà 14B9 Ngô Tất Tố gồm 1 mặt bằng tầng trệt và 5 phòng trọ đầy đủ nội thất, điện 4.000 đ/kWh, nước 25.000 đ/m³, miễn phí dịch vụ.',
        },
      });

      const propertyIdByCode: Record<string, string> = {};

      for (const item of REAL_PROPERTIES) {
        const created = await tx.property.create({
          data: {
            houseId: item.houseKey === 'B8' ? houseB8.id : houseB9.id,
            code: item.code,
            name: item.name,
            type: item.type,
            address: item.address,
            area: item.area,
            monthlyRent: item.monthlyRent,
            deposit: item.deposit,
            electricityRate: 4000,
            waterRate: 25000,
            serviceFee: 0,
            status: item.status,
            availableFrom: item.availableFrom ?? null,
            description: item.description,
            images: item.images,
            tenantName: item.tenantName ?? null,
            tenantPhone: item.tenantPhone ?? null,
            tenantCitizenId: item.tenantCitizenId ?? null,
            leaseStartDate: item.leaseStartDate ?? null,
            leaseEndDate: item.leaseEndDate ?? null,
            depositPaid: item.depositPaid ?? null,
            tenantCount: item.tenantCount ?? 1,
            vehicleCount: item.vehicleCount ?? 0,
            rentalNotes: item.rentalNotes ?? null,
          },
          select: { id: true, code: true },
        });
        propertyIdByCode[created.code] = created.id;
      }

      const bookingSeeds = [
        {
          propertyCode: 'MB-14B9',
          customerName: 'Nguyễn Thị Thảo',
          customerPhone: '0907123456',
          desiredMoveIn: new Date('2026-12-20'),
          message: 'Giờ hẹn: 10:00 - Xem mặt bằng mở tiệm cà phê mang đi.',
          source: 'AI_AGENT',
          status: BookingStatus.PENDING,
        },
        {
          propertyCode: 'P101-B9',
          customerName: 'Trần Minh Khôi',
          customerPhone: '0918234567',
          desiredMoveIn: new Date('2026-12-18'),
          message: 'Giờ hẹn: 14:30 - Hai bạn đi làm văn phòng muốn qua xem phòng có bếp riêng.',
          source: 'AI_AGENT',
          status: BookingStatus.PENDING,
        },
        {
          propertyCode: 'P201-B8',
          customerName: 'Phạm Quỳnh Anh',
          customerPhone: '0939345678',
          desiredMoveIn: new Date('2026-12-22'),
          message: 'Giờ hẹn: 18:00 - Hẹn xem phòng ban công lớn thoáng sáng sau giờ làm.',
          source: 'WEB_FORM',
          status: BookingStatus.CONTACTED,
        },
        {
          propertyCode: 'P101-B8',
          customerName: 'Lê Hoàng Phúc',
          customerPhone: '0976456789',
          desiredMoveIn: new Date('2026-12-19'),
          message: 'Giờ hẹn: 09:30 - Đã hẹn qua xem trực tiếp phòng gác lửng.',
          source: 'AI_AGENT',
          status: BookingStatus.CONFIRMED,
        },
        {
          propertyCode: 'P401-B8',
          customerName: 'Võ Thành Đạt',
          customerPhone: '0983567890',
          desiredMoveIn: new Date('2027-01-02'),
          message: 'Giờ hẹn: 16:00 - Muốn xem trước phòng sân thượng để đặt cọc dọn vào đầu tháng 1.',
          source: 'AI_AGENT',
          status: BookingStatus.PENDING,
        },
      ];

      for (const b of bookingSeeds) {
        const propertyId = propertyIdByCode[b.propertyCode];
        if (!propertyId) continue;
        await tx.bookingRequest.create({
          data: {
            propertyId,
            customerName: b.customerName,
            customerPhone: b.customerPhone,
            desiredMoveIn: b.desiredMoveIn,
            message: b.message,
            source: b.source,
            status: b.status,
          },
        });
      }
    });

    console.log(
      `✔ Đã nạp dữ liệu thực tế: 2 tòa nhà (14B8: 9 phòng, 14B9: 1 mặt bằng + 5 phòng), tổng ${REAL_PROPERTIES.length} đơn vị và 5 lịch hẹn xem phòng.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  console.error('✘ Nạp dữ liệu thực tế thất bại:', err);
  process.exit(1);
});
