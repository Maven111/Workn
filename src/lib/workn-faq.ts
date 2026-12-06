export interface WorknFaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  keywords: string[];
}

export const WORKN_FAQS: WorknFaqItem[] = [
  {
    id: 'power-reliability',
    category: 'Infrastructure',
    question: 'What happens when NEPA takes light? Will my Zoom call drop?',
    answer:
      'Your calls will not drop. Workn runs on a 0ms solar inverter switchover backed by a standby diesel generator. When the national grid (EKEDC) goes out, power transitions seamlessly without resetting routers or interrupting live video meetings.',
    keywords: [
      'power', 'nepa', 'light', 'electricity', 'ekedc', 'inverter', 'solar',
      'generator', 'zoom', 'call', 'outage', 'blackout', 'switchover', 'battery',
    ],
  },
  {
    id: 'internet-speed',
    category: 'Infrastructure',
    question: 'How fast and reliable is the internet for engineers and uploads?',
    answer:
      'Workn uses a load-balanced dual-link setup combining terrestrial fiber with a Starlink backup uplink. Even if a local fiber cut occurs, traffic routes automatically through Starlink so GitHub pushes, cloud deployments, and HD video calls stay stable.',
    keywords: [
      'internet', 'wifi', 'wi-fi', 'starlink', 'fiber', 'fibre', 'speed',
      'upload', 'download', 'bandwidth', 'network', 'aws', 'github', 'remote',
    ],
  },
  {
    id: 'plans-and-pricing',
    category: 'Memberships',
    question: 'What membership plans do you offer and what is included?',
    answer:
      'We offer four transparent NGN plans: Day Pass (₦5,000/day for full hot-desk access), Flexi Nomad (₦45,000/month with 12 coworking days and 2 meeting room hours), Dedicated Resident (₦85,000/month with a reserved desk, locker, 24/7 keycard access, and 6 meeting room hours), and Executive Studio (₦180,000/month with 30 days access and 15 meeting room hours).',
    keywords: [
      'plan', 'plans', 'price', 'pricing', 'cost', 'how much', 'day pass',
      'flexi', 'nomad', 'dedicated', 'resident', 'executive', 'studio',
      'monthly', 'subscription', 'membership', 'fee', 'ngn', 'naira',
    ],
  },
  {
    id: 'hours-and-weekends',
    category: 'Operations',
    question: 'What are your opening hours and can I work after hours or on weekends?',
    answer:
      'Our Lagos hub is open Monday through Saturday from 8:00 AM to 8:00 PM for Day Pass and Flexi Nomad members. Dedicated Resident and Executive Studio members receive 24/7 keycard access, including Sundays and late evenings, with guarded on-site parking.',
    keywords: [
      'hour', 'hours', 'open', 'opening', 'close', 'closing', 'weekend',
      'saturday', 'sunday', 'night', '24/7', 'time', 'schedule', 'parking', 'security',
    ],
  },
  {
    id: 'payment-methods',
    category: 'Payments',
    question: 'Can I pay via bank transfer or POS instead of a debit card?',
    answer:
      'Yes. You can pay online via Paystack (debit card or instant bank transfer), or pay on-site at reception via corporate bank transfer or Moniepoint POS terminal. Verified payment receipts are recorded directly in your Member Dashboard.',
    keywords: [
      'pay', 'payment', 'payments', 'card', 'transfer', 'bank', 'pos',
      'moniepoint', 'paystack', 'ussd', 'cash', 'invoice', 'receipt', 'billing',
    ],
  },
  {
    id: 'cancellations-and-refunds',
    category: 'Bookings',
    question: 'What happens if I cancel a desk or meeting room booking?',
    answer:
      'You can cancel any upcoming confirmed booking directly from the "My Bookings" tab in your Member Dashboard. Any coworking days or meeting room hours deducted for that reservation are automatically reinstated to your benefit ledger.',
    keywords: [
      'cancel', 'cancellation', 'refund', 'rebook', 'reschedule', 'book',
      'booking', 'desk', 'boardroom', 'meeting room', 'booth', 'ledger',
    ],
  },
  {
    id: 'benefit-rollover',
    category: 'Memberships',
    question: 'Do unused coworking days or meeting room hours roll over?',
    answer:
      'Monthly subscription benefits reset at the start of each calendar billing cycle and do not roll over by default. You can monitor your exact remaining days and meeting room hours in real time from your Member Dashboard.',
    keywords: [
      'rollover', 'roll over', 'unused', 'expire', 'expiry', 'remaining',
      'balance', 'allowance', 'benefits', 'reset', 'carry over',
    ],
  },
  {
    id: 'privacy-and-deletion',
    category: 'Privacy & Compliance',
    question: 'Can I delete my account and personal data?',
    answer:
      'Yes. Under NDPA 2023 Section 34, you can request account deletion from the Security & Privacy tab in your dashboard. Your account locks immediately, all active browser sessions across devices are revoked, and personal contact details are anonymised, while statutory tax invoices are preserved for 6 years under Nigerian CAMA and LIRS regulations.',
    keywords: [
      'delete', 'deletion', 'privacy', 'data', 'ndpa', 'gdpr', 'cama',
      'lirs', 'account', 'erase', 'erasure', 'security', 'lock',
    ],
  },
];

/**
 * Matches a custom user question against Workn's public FAQ knowledge base.
 */
export function answerWorknQuestion(rawQuestion: string): {
  matched: boolean;
  answer: string;
  category: string;
  matchedQuestion?: string;
} {
  const normalized = rawQuestion
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = normalized.split(' ').filter((w) => w.length > 1);

  let bestItem: WorknFaqItem | null = null;
  let bestScore = 0;

  for (const item of WORKN_FAQS) {
    let score = 0;

    // Exact phrase match on keywords
    for (const kw of item.keywords) {
      if (normalized.includes(kw)) {
        score += kw.includes(' ') ? 4 : 2.5;
      }
    }

    // Overlap with question text words
    const questionLower = item.question.toLowerCase();
    for (const w of words) {
      if (w.length >= 3 && questionLower.includes(w)) {
        score += 1.2;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  if (bestItem && bestScore >= 2) {
    return {
      matched: true,
      answer: bestItem.answer,
      category: bestItem.category,
      matchedQuestion: bestItem.question,
    };
  }

  return {
    matched: false,
    category: 'Unavailable',
    answer: 'I do not have that information available in my current records.',
  };
}

