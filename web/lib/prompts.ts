// Hot IP list for midastoy.com
export const HOT_IPS = [
  "LABUBU", "BABY THREE", "CRY BABY", "BIKINI BOTTOM", "BABY MOLLY",
  "DIMOO", "DODO NAMI", "LIILA'S", "SKULLPANDA", "NOMMI",
  "TWINKLE TWINKLE", "HACIPUPU", "HIRONO BEAR", "MAYMEI", "Q.KID",
  "STITCH", "YOOKI OXYGEN", "ZSIGA"
];

export const TOP_IPS = "LABUBU, CRY BABY, SKULLPANDA, DIMOO, HIRONO";

// Email phases
export const EMAIL_PHASES: Record<number, { name: string; goal: string }> = {
  1: { name: "Ice Breaker", goal: "Build trust and brand awareness" },
  2: { name: "Engagement", goal: "Drive website traffic" },
  3: { name: "Conversion", goal: "Get reply or first order" },
  4: { name: "Final Push", goal: "Last follow-up, maximize conversion" }
};

// Subject line templates
export const SUBJECT_TEMPLATES: Record<string, Record<number, string>> = {
  "customers": {
    1: "Spotted: Rare LABUBU you might love",
    2: "Your CRY BABY & SKULLPANDA update",
    3: "Closing your file - last chance inside",
    4: "Final notice: Your exclusive offer expires today"
  },
  "brick & mortar": {
    1: "Local stores are selling out of these",
    2: "LABUBU restock alert + bestseller list",
    3: "{contact_name}, quick question before I go",
    4: "Last chance: Exclusive wholesale pricing ends soon"
  },
  "online seller": {
    1: "What top eBay sellers are sourcing now",
    2: "LABUBU trend data + HD images inside",
    3: "Final offer: Custom sourcing for your store",
    4: "Closing out: Your sourcing opportunity expires"
  },
  "side hustler": {
    1: "Turn $200 into a toy reselling business",
    2: "Your LABUBU starter kit is ready",
    3: "Last call - beginner pricing expires soon",
    4: "Final reminder: Start your toy business today"
  }
};

// Audience strategies with pain points
export const AUDIENCE_STRATEGIES: Record<string, {
  logic: string;
  pain_point: string;
  key_points: string[];
  hooks: string[];
  cta_phase1: string;
  cta_phase2: string;
  cta_phase3: string;
  cta_phase4: string;
}> = {
  "customers": {
    logic: "Emotional resonance + Scarcity",
    pain_point: "Hard to find authentic items, fear of fakes",
    key_points: ["100% authentic guaranteed", "Limited editions in stock", "Exclusive pre-release access", "Fast US shipping"],
    hooks: [
      "Noticed you collect authentic designer toys...",
      "Following up on the LABUBU you were looking for...",
      "One last reach out about your wishlist...",
      "This is my final message about your exclusive offer..."
    ],
    cta_phase1: "Spin our lucky wheel at midastoy.com",
    cta_phase2: "Check availability at midastoy.com",
    cta_phase3: "Reply with your wishlist",
    cta_phase4: "Visit midastoy.com now before this offer expires"
  },
  "brick & mortar": {
    logic: "Risk reduction + Inventory turnover",
    pain_point: "Need stable supply, fast-selling items, quick restock, low returns",
    key_points: ["Proven bestsellers only", "US warehouse = 3-10 day restock", "Low return rate (quality guaranteed)", "50-100% markup potential"],
    hooks: [
      "Saw your store carries quality collectibles...",
      "Quick follow-up on our bestseller list...",
      "Final reach out about restocking faster...",
      "Last opportunity to secure wholesale pricing..."
    ],
    cta_phase1: "Get this week's local store bestsellers",
    cta_phase2: "Schedule a quick call",
    cta_phase3: "Reply with your focus categories",
    cta_phase4: "Lock in your wholesale rate at midastoy.com today"
  },
  "online seller": {
    logic: "Traffic capture + Operations support",
    pain_point: "Need unique products, good margins, sellable stories, data to prove it sells",
    key_points: ["Trending IPs with proven sales data", "High margins (2-3x markup)", "HD images + product stories included", "Stable supply for scaling"],
    hooks: [
      "Noticed your store features trending collectibles...",
      "Following up with sales trend data...",
      "Last chance for the sourcing offer...",
      "Final reminder about your exclusive sourcing deal..."
    ],
    cta_phase1: "Get our HD product images",
    cta_phase2: "Download hot-selling predictions",
    cta_phase3: "Reply with your top categories",
    cta_phase4: "Claim your sourcing deal at midastoy.com"
  },
  "side hustler": {
    logic: "Low barrier + Selection guidance",
    pain_point: "Need low MOQ, fast shipping, no capital lock-up. Want to order tonight, start earning next week",
    key_points: ["Start with just $200", "Order today, sell next week", "No inventory risk", "Hand-picked beginner items"],
    hooks: [
      "Starting a side business in collectibles?",
      "Your starter guide is ready...",
      "Final offer for new sellers...",
      "This is it - your last chance to start..."
    ],
    cta_phase1: "Claim your starter guide",
    cta_phase2: "Download the reselling handbook",
    cta_phase3: "Reply with your budget",
    cta_phase4: "Start your business now at midastoy.com"
  }
};

export function getSubjectLine(identity: string, followUpNumber: number, contactName: string = ""): string {
  const identityLower = identity.toLowerCase().trim();
  const templates = SUBJECT_TEMPLATES[identityLower] || SUBJECT_TEMPLATES["customers"];
  let subject = templates[followUpNumber] || "Question about your business";

  if (contactName && subject.includes("{contact_name}")) {
    subject = subject.replace("{contact_name}", contactName);
  } else if (subject.includes("{contact_name}")) {
    subject = subject.replace("{contact_name}, ", "");
  }

  return subject;
}

export function buildEmailPrompt(
  contactName: string,
  identity: string,
  followUpNumber: number
): string {
  const identityLower = identity.toLowerCase().trim();
  const strategy = AUDIENCE_STRATEGIES[identityLower] || AUDIENCE_STRATEGIES["customers"];
  const phase = EMAIL_PHASES[followUpNumber] || EMAIL_PHASES[1];

  const hookIndex = Math.min(followUpNumber - 1, strategy.hooks.length - 1);
  const sampleHook = strategy.hooks[hookIndex];

  const ctaKey = `cta_phase${followUpNumber}` as keyof typeof strategy;
  const cta = strategy[ctaKey] || "Visit midastoy.com";

  const recipientName = contactName || "there";

  const wordRequirement = followUpNumber === 1
    ? "Word count: 50-125 words ONLY (crucial for first impression)"
    : "No strict word limit - be as detailed as needed";

  const lengthNote = followUpNumber === 1
    ? "Keep it SHORT and punchy"
    : "Can be longer - provide more value and details";

  const toneNote = followUpNumber === 1
    ? "First contact - build curiosity, keep it brief"
    : followUpNumber === 2
    ? "Follow-up - provide more details, add gentle urgency"
    : followUpNumber === 3
    ? "Third email - go deeper on value, create urgency, special offer"
    : "FINAL email - maximum urgency, last chance messaging, strong CTA to midastoy.com";

  return `Write an outreach email for midastoy.com (designer toy wholesale).

**CRITICAL REQUIREMENTS:**
- ${wordRequirement}
- Mobile-friendly: Use short paragraphs for easy reading
- NO generic openings like "I hope this email finds you well"
- English only

**EMAIL FORMAT (MUST FOLLOW THIS EXACT STRUCTURE):**
\`\`\`
Dear ${recipientName},

[Opening hook paragraph]

[Value paragraph(s)]

[Call to action paragraph]

Best regards,
The MidasToy Team
\`\`\`

**AUDIENCE:** ${identity}
**THEIR PAIN POINT:** ${strategy.pain_point}
**OUR SOLUTION:** ${strategy.logic}
**PHASE:** ${phase.name} - ${phase.goal}

**CONTENT STRUCTURE (Hook-Value-Action):**

1. HOOK: Start with something attention-grabbing relevant to their business
   Example style: "${sampleHook}"

2. VALUE - Address their pain point:
   Key benefits: ${strategy.key_points.join(", ")}
   Hot IPs: ${TOP_IPS}
   ${lengthNote}

3. ACTION: "${cta}"

**TONE:**
- ${toneNote}
- Conversational, not salesy

**IMPORTANT FORMATTING RULES:**
- Start with "Dear [Name]," (capitalize first letter of name)
- Use blank lines between paragraphs for readability
- Proper capitalization: sentence beginnings, proper nouns, IP names (LABUBU, DIMOO, etc.)
- MUST include midastoy.com naturally in the email body (e.g., "check out midastoy.com" or "visit us at midastoy.com")
- End with exactly:
  "Best regards,
  The MidasToy Team
  midastoy.com"
- Do NOT use brackets [] or placeholders in the final email

Write the email now:`;
}
