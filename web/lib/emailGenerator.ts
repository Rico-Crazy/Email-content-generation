import { Customer, GeneratedEmail } from './types';
import { buildEmailPrompt, getSubjectLine } from './prompts';
import { getOptimalSendDate } from './dateUtils';
import { generateEmail } from './aiService';

// Single phase intervals (days from now)
const PHASE_INTERVALS: Record<number, number> = {
  1: 1,  // Day 1
  2: 3,  // Day 3
  3: 7,  // Day 7
  4: 14  // Day 14 (final push)
};

export async function generateEmailForCustomer(
  customer: Customer,
  phase: number,
  baseDate: Date
): Promise<GeneratedEmail> {
  const interval = PHASE_INTERVALS[phase] || 1;

  // Generate subject line
  const subject = getSubjectLine(
    customer.identity,
    phase,
    customer.contact_name
  );

  // Generate email body
  const prompt = buildEmailPrompt(
    customer.contact_name,
    customer.identity,
    phase
  );

  let body: string;
  try {
    body = await generateEmail(prompt);
  } catch (error) {
    body = `[Generation failed: ${error}]`;
  }

  // Calculate optimal send date
  const sendDateTime = getOptimalSendDate(baseDate, interval);

  return {
    email: customer.email,
    contactName: customer.contact_name,
    identity: customer.identity,
    phase,
    subject,
    body,
    sendDate: sendDateTime.date,
    sendTime: sendDateTime.time,
    dayOfWeek: sendDateTime.dayOfWeek
  };
}

export async function generateAllEmails(
  customers: Customer[],
  phase: number,
  onProgress?: (current: number, total: number, email: string) => void
): Promise<GeneratedEmail[]> {
  const baseDate = new Date();
  const allEmails: GeneratedEmail[] = [];
  const total = customers.length;

  for (let i = 0; i < customers.length; i++) {
    const customer = customers[i];

    if (onProgress) {
      onProgress(i + 1, total, customer.email);
    }

    const email = await generateEmailForCustomer(customer, phase, baseDate);
    allEmails.push(email);
  }

  return allEmails;
}
