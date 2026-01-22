import { Customer, GeneratedEmail } from './types';
import { buildEmailPrompt, getSubjectLine } from './prompts';
import { getOptimalSendDate, FOLLOW_UP_INTERVALS } from './dateUtils';
import { generateEmail } from './aiService';

export async function generateEmailsForCustomer(
  customer: Customer,
  baseDate: Date,
  onProgress?: (phase: number) => void
): Promise<GeneratedEmail[]> {
  const emails: GeneratedEmail[] = [];

  for (let i = 0; i < FOLLOW_UP_INTERVALS.length; i++) {
    const phase = i + 1;
    const interval = FOLLOW_UP_INTERVALS[i];

    if (onProgress) {
      onProgress(phase);
    }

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

    emails.push({
      email: customer.email,
      contactName: customer.contact_name,
      identity: customer.identity,
      phase,
      subject,
      body,
      sendDate: sendDateTime.date,
      sendTime: sendDateTime.time,
      dayOfWeek: sendDateTime.dayOfWeek
    });
  }

  return emails;
}

export async function generateAllEmails(
  customers: Customer[],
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

    const emails = await generateEmailsForCustomer(customer, baseDate);
    allEmails.push(...emails);
  }

  return allEmails;
}
