// Default Emergency Contacts for India
export const DEFAULT_EMERGENCY_CONTACTS = [
  {
    id: 'police',
    name: 'Police Emergency',
    number: '100',
    description: 'National emergency police number',
  },
  {
    id: 'women-helpline',
    name: 'Women Helpline',
    number: '1091',
    description: '24/7 women helpline across India',
  },
  {
    id: 'disaster',
    name: 'Disaster Management',
    number: '108',
    description: 'Emergency medical and disaster response',
  },
  {
    id: 'childhelp',
    name: 'Child Helpline',
    number: '1098',
    description: 'Support for children in distress',
  },
  {
    id: 'suicide',
    name: 'Suicide Prevention',
    number: '9152987821',
    description: 'Mental health crisis support',
  },
];

// Regional emergency contacts
export const REGIONAL_CONTACTS: Record<string, any> = {
  delhi: {
    name: 'Delhi Police',
    number: '011-2301-5070',
  },
  mumbai: {
    name: 'Mumbai Police',
    number: '022-2620-0000',
  },
  bangalore: {
    name: 'Bangalore Police',
    number: '080-2293-5500',
  },
  hyderabad: {
    name: 'Hyderabad Police',
    number: '040-2779-9999',
  },
};

// Utility functions
export function callEmergency(number: string) {
  const cleanNumber = number.replace(/[^\d+]/g, '');
  window.location.href = `tel:${cleanNumber}`;
}

export function sendSMS(number: string, message: string) {
  const cleanNumber = number.replace(/[^\d+]/g, '');
  window.location.href = `sms:${cleanNumber}?body=${encodeURIComponent(message)}`;
}

export function formatPhoneNumber(number: string): string {
  const cleaned = number.replace(/[^\d+]/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return cleaned;
}
