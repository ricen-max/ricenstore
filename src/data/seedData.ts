import type {
  AuditLogEntry,
  DeliveryMethodType,
  GamepassCheckResult,
  RobloxUsernameCheck,
  RobuxOrder,
  RobuxPackage,
  RobuxSource,
  UserAccount,
  VoucherCode,
  WalletMutation,
} from '../types/ricen';

export const RICEN_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAhOeFvwBSaWY4L8ohNQZPtdzI5XzfgnC9oNYdikjHEpmmmTWSiouCeqeIkFLC_vSq5ADyhP78D_3gK7p91iC7P03-KQouN-IWzaWTZOPMLi9Ku_lf70137Z3rYyZsSVMnWuL5g8EycUlk19s-cKg3_nCE4kylxIi2RsEck3NltuF5ubJPUUbGUr8PRqzoddeW_xT8-ijprZwWmX7hsCfBeDUML8jii9G7UGrTNxwhS3UArvm91pVFrkpVR';

export const HERO_ROBUX_IMAGE = '/src/assets/images/hero_robux_storefront_1796103817533.jpg';
export const DELIVERY_METHODS_IMAGE = '/src/assets/images/robux_delivery_methods_1796103818577.jpg';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRobux(amount: number): string {
  return `${new Intl.NumberFormat('id-ID').format(amount)} R$`;
}

/**
 * Roblox platform fee is ~30% on Gamepasses.
 * To receive `netRobux`, the customer sets the Gamepass price to ceil(netRobux / 0.7).
 */
export function calculateGamepassGrossRobux(netRobux: number): number {
  return Math.ceil(netRobux / 0.7);
}

export const DELIVERY_METHOD_META: Record<
  DeliveryMethodType,
  {
    id: DeliveryMethodType;
    label: string;
    shortLabel: string;
    speed: string;
    description: string;
    requiresGamepass: boolean;
  }
> = {
  payout_komunitas: {
    id: 'payout_komunitas',
    label: 'Payout Komunitas (Group Payout)',
    shortLabel: 'Payout Komunitas',
    speed: 'Otomatis / Konfirmasi Admin',
    description:
      'Dikirim langsung dari saldo Robux komunitas toko. Wajib sudah bergabung minimal 14 hari di grup Roblox Ricen Pedia agar cair instan.',
    requiresGamepass: false,
  },
  gamepass: {
    id: 'gamepass',
    label: 'Gamepass (Include Pajak 30%)',
    shortLabel: 'Gamepass',
    speed: '5–7 Hari Pending Roblox',
    description:
      'Buat Gamepass dengan nominal kotor yang dihitung otomatis (potongan platform ~30%). Sistem memverifikasi tautan & harga sebelum pembelian.',
    requiresGamepass: true,
  },
  via_username: {
    id: 'via_username',
    label: 'Via Username (Gift Resmi)',
    shortLabel: 'Via Username',
    speed: 'Semi-Otomatis Admin',
    description:
      'Cukup validasi username Roblox tanpa kata sandi maupun cookie. Admin memproses pengiriman melalui jalur gift resmi.',
    requiresGamepass: false,
  },
};

export function validateRobloxUsernameMock(rawUsername: string): RobloxUsernameCheck | null {
  const clean = rawUsername.trim().replace(/^@/, '');
  if (clean.length < 3 || !/^[a-zA-Z0-9_]+$/.test(clean)) {
    return null;
  }

  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) % 900000000;
  }
  const robloxUserId = 100000000 + hash;

  // Deterministic realistic group tenure for testing both eligible & pending-admin cases
  const joinedGroupDays = clean.toLowerCase().includes('baru') ? 4 : 18 + (hash % 40);
  const groupEligible = joinedGroupDays >= 14;

  return {
    username: clean,
    robloxUserId,
    displayName: clean.charAt(0).toUpperCase() + clean.slice(1),
    joinedGroupDays,
    groupEligible,
    verifiedAt: new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
  };
}

export function verifyGamepassInput(
  rawUrl: string,
  netRobux: number
): { ok: boolean; error?: string; result?: GamepassCheckResult } {
  const trimmed = rawUrl.trim();
  const requiredGrossRobux = calculateGamepassGrossRobux(netRobux);

  if (!trimmed) {
    return { ok: false, error: 'Masukkan tautan atau ID Gamepass Roblox Anda.' };
  }

  const idMatch = trimmed.match(/(\d{6,14})/);
  if (!idMatch) {
    return {
      ok: false,
      error:
        'Format tautan tidak valid. Gunakan URL roblox.com/game-pass/ID atau masukkan minimal 6 digit ID Gamepass.',
    };
  }

  const gamepassId = idMatch[1];
  const normalizedUrl = trimmed.startsWith('http')
    ? trimmed
    : `https://www.roblox.com/game-pass/${gamepassId}`;

  return {
    ok: true,
    result: {
      gamepassUrl: normalizedUrl,
      gamepassId,
      requiredGrossRobux,
      detectedPriceRobux: requiredGrossRobux,
      verified: true,
    },
  };
}

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'USR-001',
    name: 'Rizqy Pratama',
    email: 'rizqy@ricenpedia.id',
    password: 'ricenpedia123',
    role: 'pelanggan',
    balance: 0,
    tierLabel: 'Pelanggan Terdaftar',
    joinedAt: '12 Jan 2026',
    active: true,
  },
  {
    id: 'USR-002',
    name: 'Nadia Kurniawan (Kios Blox)',
    email: 'reseller@ricenpedia.id',
    password: 'reseller123',
    role: 'reseller',
    resellerLevel: 'Gold',
    balance: 2450000,
    tierLabel: 'Reseller Gold',
    joinedAt: '03 Feb 2026',
    active: true,
  },
  {
    id: 'USR-003',
    name: 'Dimas Aditya',
    email: 'admin@ricenpedia.id',
    password: 'admin123',
    role: 'admin',
    balance: 0,
    tierLabel: 'Administrator',
    joinedAt: '01 Jan 2026',
    active: true,
  },
  {
    id: 'USR-004',
    name: 'Fajar Blox Store',
    email: 'fajar.blox@ricenpedia.id',
    password: 'fajar123',
    role: 'reseller',
    resellerLevel: 'Silver',
    balance: 875000,
    tierLabel: 'Reseller Silver',
    joinedAt: '19 Mar 2026',
    active: true,
  },
];

export const INITIAL_ROBUX_PACKAGES: RobuxPackage[] = [
  {
    id: 'rbx-100',
    name: '100 Robux',
    robuxAmount: 100,
    category: 'Paket Hemat',
    basePrice: 16500,
    silverPrice: 15200,
    goldPrice: 14500,
    imageUrl: '/src/assets/images/robux_pack_starter_1796103818456.jpg',
    description: 'Paket pemula untuk aksesoris avatar, item katalog, dan gamepass ringan Roblox.',
    available: true,
  },
  {
    id: 'rbx-400',
    name: '400 Robux',
    robuxAmount: 400,
    category: 'Paket Hemat',
    basePrice: 64000,
    silverPrice: 59500,
    goldPrice: 57000,
    imageUrl: '/src/assets/images/robux_pack_starter_1796103818456.jpg',
    description: 'Nominal favorit untuk pembelian emote, outfit bundle, atau private server bulanan.',
    available: true,
  },
  {
    id: 'rbx-800',
    name: '800 Robux',
    robuxAmount: 800,
    category: 'Paket Populer',
    basePrice: 126000,
    silverPrice: 118000,
    goldPrice: 113500,
    imageUrl: '/src/assets/images/robux_pack_popular_1796103818513.jpg',
    description: 'Paling banyak dipilih pemain untuk gamepass fitur utama di game populer Roblox.',
    available: true,
  },
  {
    id: 'rbx-1700',
    name: '1.700 Robux',
    robuxAmount: 1700,
    category: 'Paket Populer',
    basePrice: 262000,
    silverPrice: 247000,
    goldPrice: 238000,
    imageUrl: '/src/assets/images/robux_pack_popular_1796103818513.jpg',
    description: 'Paket menengah bernilai hemat untuk upgrade karakter dan koleksi limited items.',
    available: true,
  },
  {
    id: 'rbx-4500',
    name: '4.500 Robux',
    robuxAmount: 4500,
    category: 'Paket Sultan',
    basePrice: 675000,
    silverPrice: 642000,
    goldPrice: 618000,
    imageUrl: '/src/assets/images/robux_pack_mega_1796103818535.jpg',
    description: 'Stok Robux besar dengan prioritas antrean pengiriman dan dukungan penuh komunitas.',
    available: true,
  },
  {
    id: 'rbx-10000',
    name: '10.000 Robux',
    robuxAmount: 10000,
    category: 'Paket Sultan',
    basePrice: 1475000,
    silverPrice: 1410000,
    goldPrice: 1360000,
    imageUrl: '/src/assets/images/robux_pack_mega_1796103818535.jpg',
    description: 'Paket maksimal untuk kreator, kolektor UGC, dan pembelian item bernilai tinggi.',
    available: true,
  },
];

export const INITIAL_ROBUX_SOURCES: RobuxSource[] = [
  {
    id: 'SRC-01',
    groupName: 'Komunitas Utama Ricen Pedia',
    groupId: '34819204',
    balanceRobux: 18400,
    lowThresholdRobux: 5000,
  },
  {
    id: 'SRC-02',
    groupName: 'Komunitas Cadangan Ricen II',
    groupId: '35104492',
    balanceRobux: 2800,
    lowThresholdRobux: 4000,
  },
];

export const INITIAL_VOUCHERS: VoucherCode[] = [
  {
    id: 'VCH-01',
    code: 'RICEN10',
    discountType: 'nominal',
    discountValue: 10000,
    minOrderRp: 50000,
    quotaRemaining: 42,
    active: true,
  },
  {
    id: 'VCH-02',
    code: 'ROBUX5',
    discountType: 'percent',
    discountValue: 5,
    minOrderRp: 100000,
    quotaRemaining: 25,
    active: true,
  },
  {
    id: 'VCH-03',
    code: 'HEMAT2K',
    discountType: 'nominal',
    discountValue: 2000,
    minOrderRp: 15000,
    quotaRemaining: 120,
    active: true,
  },
];

export const INITIAL_ORDERS: RobuxOrder[] = [
  {
    id: 'RP-RBX-8841',
    createdAt: '30 Nov 2026, 20:42',
    expiresAt: '30 Nov 2026, 23:42',
    userId: 'USR-002',
    userName: 'Nadia Kurniawan (Kios Blox)',
    userRole: 'reseller',
    robloxUsername: 'RizqyBloxID',
    robloxUserId: 482910441,
    robloxDisplayName: 'RizqyBloxID',
    packageId: 'rbx-800',
    packageName: '800 Robux',
    robuxAmount: 800,
    deliveryMethod: 'payout_komunitas',
    paymentChannel: 'Saldo Dompet',
    tripayReference: 'WALLET-8841',
    tripayPayCode: 'Potong Saldo Reseller',
    discountAmount: 0,
    subtotalPrice: 113500,
    totalPaid: 113500,
    resellerCommission: 12500,
    status: 'success',
    deliveryQueueAttempts: 1,
    maxAttempts: 3,
    sourceGroupId: '34819204',
    deliveryNote: 'Payout Komunitas otomatis berhasil dikirim ke akun RizqyBloxID.',
  },
  {
    id: 'RP-RBX-8840',
    createdAt: '30 Nov 2026, 19:15',
    expiresAt: '30 Nov 2026, 22:15',
    userId: 'USR-001',
    userName: 'Rizqy Pratama',
    userRole: 'pelanggan',
    robloxUsername: 'AldiCraft99',
    robloxUserId: 291044812,
    robloxDisplayName: 'AldiCraft99',
    packageId: 'rbx-400',
    packageName: '400 Robux',
    robuxAmount: 400,
    deliveryMethod: 'gamepass',
    gamepassCheck: {
      gamepassUrl: 'https://www.roblox.com/game-pass/882910441',
      gamepassId: '882910441',
      requiredGrossRobux: 572,
      detectedPriceRobux: 572,
      verified: true,
    },
    paymentChannel: 'QRIS',
    tripayReference: 'DEV-T291008840',
    tripayPayCode: 'QRIS-TRIPAY-8840',
    voucherCode: 'HEMAT2K',
    discountAmount: 2000,
    subtotalPrice: 64000,
    totalPaid: 62000,
    resellerCommission: 0,
    status: 'processing',
    deliveryQueueAttempts: 1,
    maxAttempts: 3,
    deliveryNote: 'Pembayaran Tripay terverifikasi. Menunggu antrean pembelian Gamepass (572 R$).',
  },
  {
    id: 'RP-RBX-8839',
    createdAt: '30 Nov 2026, 18:04',
    expiresAt: '30 Nov 2026, 21:04',
    userId: 'USR-004',
    userName: 'Fajar Blox Store',
    userRole: 'reseller',
    robloxUsername: 'Kenzoo_YT',
    robloxUserId: 774129004,
    robloxDisplayName: 'Kenzoo_YT',
    packageId: 'rbx-1700',
    packageName: '1.700 Robux',
    robuxAmount: 1700,
    deliveryMethod: 'via_username',
    paymentChannel: 'Saldo Dompet',
    tripayReference: 'WALLET-8839',
    tripayPayCode: 'Potong Saldo Reseller',
    discountAmount: 0,
    subtotalPrice: 247000,
    totalPaid: 247000,
    resellerCommission: 15000,
    status: 'failed',
    deliveryQueueAttempts: 2,
    maxAttempts: 3,
    deliveryNote: 'Antrean worker gagal sementara (timeout API). Siap dicoba ulang atau refund.',
  },
  {
    id: 'RP-RBX-8838',
    createdAt: '30 Nov 2026, 17:10',
    expiresAt: '30 Nov 2026, 20:10',
    userId: 'USR-001',
    userName: 'Rizqy Pratama',
    userRole: 'pelanggan',
    robloxUsername: 'SintaRoblox',
    robloxUserId: 518293001,
    robloxDisplayName: 'SintaRoblox',
    packageId: 'rbx-100',
    packageName: '100 Robux',
    robuxAmount: 100,
    deliveryMethod: 'payout_komunitas',
    paymentChannel: 'BCA Virtual Account',
    tripayReference: 'DEV-T291008838',
    tripayPayCode: '8801029384718838',
    discountAmount: 0,
    subtotalPrice: 16500,
    totalPaid: 16500,
    resellerCommission: 0,
    status: 'pending',
    deliveryQueueAttempts: 0,
    maxAttempts: 3,
    deliveryNote: 'Menunggu pembayaran BCA Virtual Account melalui gateway Tripay.',
  },
];

export const INITIAL_MUTATIONS: WalletMutation[] = [
  {
    id: 'MUT-9903',
    createdAt: '30 Nov 2026, 20:42',
    userId: 'USR-002',
    type: 'Komisi',
    description: 'Komisi margin level Gold · RP-RBX-8841 (800 Robux)',
    amount: 12500,
    balanceAfter: 2450000,
    channel: 'Sistem Komisi',
  },
  {
    id: 'MUT-9902',
    createdAt: '30 Nov 2026, 20:42',
    userId: 'USR-002',
    type: 'Order Saldo',
    description: 'Order RP-RBX-8841 · 800 Robux ke @RizqyBloxID',
    amount: -113500,
    balanceAfter: 2437500,
    channel: 'Saldo Dompet',
  },
  {
    id: 'MUT-9901',
    createdAt: '29 Nov 2026, 10:15',
    userId: 'USR-002',
    type: 'Deposit',
    description: 'Deposit Saldo Reseller via Tripay BCA Virtual Account',
    amount: 1500000,
    balanceAfter: 2551000,
    channel: 'Tripay BCA VA',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-503',
    timestamp: '30 Nov 2026, 20:42',
    actor: 'System Worker (Redis)',
    action: 'PAYOUT_SUCCESS',
    target: 'RP-RBX-8841',
    detail: '800 R$ dikirim dari Komunitas Utama Ricen Pedia (34819204) ke @RizqyBloxID.',
  },
  {
    id: 'AUD-502',
    timestamp: '30 Nov 2026, 19:16',
    actor: 'Tripay Webhook',
    action: 'PAYMENT_PAID',
    target: 'RP-RBX-8840',
    detail: 'Signature HMAC Tripay valid. Status berubah pending -> paid -> processing.',
  },
  {
    id: 'AUD-501',
    timestamp: '30 Nov 2026, 18:05',
    actor: 'System Worker (Redis)',
    action: 'QUEUE_RETRY_SCHEDULED',
    target: 'RP-RBX-8839',
    detail: 'Percobaan pengiriman 2/3 gagal sementara; menunggu tindakan admin atau refund.',
  },
];
