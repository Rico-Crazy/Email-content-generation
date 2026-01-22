export interface Customer {
  email: string;
  identity: string;
  contact_name: string;
}

export interface GeneratedEmail {
  email: string;
  contactName: string;
  identity: string;
  phase: number;
  subject: string;
  body: string;
  sendDate: string;
  sendTime: string;
  dayOfWeek: string;
}

export type IdentityType = 'customers' | 'brick & mortar' | 'online seller' | 'side hustler';

export const VALID_IDENTITIES: IdentityType[] = [
  'customers',
  'brick & mortar',
  'online seller',
  'side hustler'
];
