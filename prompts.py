"""
Prompt templates for MidasToy email generation.
Using Hook-Value-Action structure for each audience segment.
Optimized for mobile reading and high conversion rates.
"""

# Core brand value proposition for midastoy.com
BRAND_VALUES = """
- 100% Authentic Products
- US Warehouse: 3-10 days delivery
- Ultra-low MOQ with mixed batch support
- High profit margins for resellers
"""

# Hot IP list for midastoy.com
HOT_IPS = [
    "LABUBU", "BABY THREE", "CRY BABY", "BIKINI BOTTOM", "BABY MOLLY",
    "DIMOO", "DODO NAMI", "LIILA'S", "SKULLPANDA", "NOMMI",
    "TWINKLE TWINKLE", "HACIPUPU", "HIRONO BEAR", "MAYMEI", "Q.KID",
    "STITCH", "YOOKI OXYGEN", "ZSIGA"
]

# Top 5 trending IPs to feature in emails
TOP_IPS = "LABUBU, CRY BABY, SKULLPANDA, DIMOO, HIRONO"

# Email phases and their goals
EMAIL_PHASES = {
    1: {
        "name": "Ice Breaker",
        "goal": "Build trust and brand awareness",
        "focus": "Highlight authenticity guarantee and hot IPs (like Labubu)",
        "metric": "Open Rate",
        "subject_style": "curiosity"
    },
    2: {
        "name": "Engagement",
        "goal": "Drive website traffic",
        "focus": "Provide exclusive resources or trend reports",
        "metric": "Click-Through Rate",
        "subject_style": "value"
    },
    3: {
        "name": "Conversion",
        "goal": "Get reply or first order",
        "focus": "Ask specific needs, offer customized quotes",
        "metric": "Reply Rate",
        "subject_style": "urgency"
    }
}

# Subject line templates (avoid "Promotion", "Discount", "Sale")
# Varied formats for better engagement
SUBJECT_TEMPLATES = {
    "customers": {
        1: "Spotted: Rare LABUBU you might love",
        2: "Your CRY BABY & SKULLPANDA update",
        3: "Closing your file - last chance inside"
    },
    "brick & mortar": {
        1: "Local stores are selling out of these",
        2: "LABUBU restock alert + bestseller list",
        3: "{contact_name}, quick question before I go"
    },
    "online seller": {
        1: "What top eBay sellers are sourcing now",
        2: "LABUBU trend data + HD images inside",
        3: "Final offer: Custom sourcing for your store"
    },
    "side hustler": {
        1: "Turn $200 into a toy reselling business",
        2: "Your LABUBU starter kit is ready",
        3: "Last call - beginner pricing expires soon"
    }
}

# Audience-specific strategies with pain points
AUDIENCE_STRATEGIES = {
    "customers": {
        "logic": "Emotional resonance + Scarcity",
        "pain_point": "Hard to find authentic items, fear of fakes",
        "key_points": [
            "100% authentic guaranteed",
            "Limited editions in stock",
            "Exclusive pre-release access",
            "Fast US shipping"
        ],
        "hooks": [
            "Noticed you collect authentic designer toys...",
            "Following up on the LABUBU you were looking for...",
            "One last reach out about your wishlist..."
        ],
        "cta_phase1": "Spin our lucky wheel at midastoy.com",
        "cta_phase2": "Check availability at midastoy.com",
        "cta_phase3": "Reply with your wishlist"
    },
    "brick & mortar": {
        "logic": "Risk reduction + Inventory turnover",
        "pain_point": "Need stable supply, fast-selling items, quick restock, low returns",
        "key_points": [
            "Proven bestsellers only",
            "US warehouse = 3-10 day restock",
            "Low return rate (quality guaranteed)",
            "50-100% markup potential"
        ],
        "hooks": [
            "Saw your store carries quality collectibles...",
            "Quick follow-up on our bestseller list...",
            "Final reach out about restocking faster..."
        ],
        "cta_phase1": "Get this week's local store bestsellers",
        "cta_phase2": "Schedule a quick call",
        "cta_phase3": "Reply with your focus categories"
    },
    "online seller": {
        "logic": "Traffic capture + Operations support",
        "pain_point": "Need unique products, good margins, sellable stories, data to prove it sells",
        "key_points": [
            "Trending IPs with proven sales data",
            "High margins (2-3x markup)",
            "HD images + product stories included",
            "Stable supply for scaling"
        ],
        "hooks": [
            "Noticed your store features trending collectibles...",
            "Following up with sales trend data...",
            "Last chance for the sourcing offer..."
        ],
        "cta_phase1": "Get our HD product images",
        "cta_phase2": "Download hot-selling predictions",
        "cta_phase3": "Reply with your top categories"
    },
    "side hustler": {
        "logic": "Low barrier + Selection guidance",
        "pain_point": "Need low MOQ, fast shipping, no capital lock-up. Want to order tonight, start earning next week",
        "key_points": [
            "Start with just $200",
            "Order today, sell next week",
            "No inventory risk",
            "Hand-picked beginner items"
        ],
        "hooks": [
            "Starting a side business in collectibles?",
            "Your starter guide is ready...",
            "Final offer for new sellers..."
        ],
        "cta_phase1": "Claim your starter guide",
        "cta_phase2": "Download the reselling handbook",
        "cta_phase3": "Reply with your budget"
    }
}


def get_subject_line(identity: str, follow_up_number: int, contact_name: str = "") -> str:
    """
    Generate email subject line.
    Avoids words like "Promotion", "Discount", "Sale".
    Uses "Question about..." format for high open rates.
    """
    identity_lower = identity.lower().strip()
    templates = SUBJECT_TEMPLATES.get(identity_lower, SUBJECT_TEMPLATES["customers"])
    subject = templates.get(follow_up_number, "Question about your business")

    # Replace placeholder if contact name provided
    if contact_name and "{contact_name}" in subject:
        subject = subject.replace("{contact_name}", contact_name)
    elif "{contact_name}" in subject:
        subject = subject.replace("{contact_name}'s store", "your store")

    return subject


def build_email_prompt(
    contact_name: str,
    identity: str,
    project_advantages: str,
    follow_up_number: int,
    language: str = "English"
) -> str:
    """
    Build the prompt for AI email generation using Hook-Value-Action structure.
    Optimized for 50-125 words and mobile reading.
    """
    identity_lower = identity.lower().strip()
    strategy = AUDIENCE_STRATEGIES.get(identity_lower, AUDIENCE_STRATEGIES["customers"])
    phase = EMAIL_PHASES.get(follow_up_number, EMAIL_PHASES[1])

    hook_index = min(follow_up_number - 1, len(strategy["hooks"]) - 1)
    sample_hook = strategy["hooks"][hook_index]

    cta_key = f"cta_phase{follow_up_number}"
    cta = strategy.get(cta_key, "Visit midastoy.com")

    pain_point = strategy.get("pain_point", "")

    # Word count requirements differ by phase
    if follow_up_number == 1:
        word_requirement = "Word count: 50-125 words ONLY (crucial for first impression)"
        length_note = "Keep it SHORT and punchy"
    else:
        word_requirement = "No strict word limit - be as detailed as needed"
        length_note = "Can be longer - provide more value and details"

    recipient_name = contact_name if contact_name else "there"

    prompt = f"""Write an outreach email for midastoy.com (designer toy wholesale).

**CRITICAL REQUIREMENTS:**
- {word_requirement}
- Mobile-friendly: Use short paragraphs for easy reading
- NO generic openings like "I hope this email finds you well"
- English only

**EMAIL FORMAT (MUST FOLLOW THIS EXACT STRUCTURE):**
```
Dear {recipient_name},

[Opening hook paragraph]

[Value paragraph(s)]

[Call to action paragraph]

Best regards,
The MidasToy Team
```

**AUDIENCE:** {identity.title()}
**THEIR PAIN POINT:** {pain_point}
**OUR SOLUTION:** {strategy["logic"]}
**PHASE:** {phase["name"]} - {phase["goal"]}

**CONTENT STRUCTURE (Hook-Value-Action):**

1. HOOK: Start with something attention-grabbing relevant to their business
   Example style: "{sample_hook}"

2. VALUE - Address their pain point:
   Key benefits: {', '.join(strategy["key_points"])}
   Hot IPs: {TOP_IPS}
   {length_note}

3. ACTION: "{cta}"

**TONE:**
- {"First contact - build curiosity, keep it brief" if follow_up_number == 1 else "Follow-up - provide more details, add gentle urgency" if follow_up_number == 2 else "Final email - go deeper on value, create urgency, special offer"}
- Conversational, not salesy

**IMPORTANT FORMATTING RULES:**
- Start with "Dear [Name]," (capitalize first letter of name)
- Use blank lines between paragraphs for readability
- Proper capitalization: sentence beginnings, proper nouns, IP names (LABUBU, DIMOO, etc.)
- End with exactly:
  "Best regards,
  The MidasToy Team"
- Do NOT use brackets [] or placeholders in the final email
- Do NOT add website URL at the end

Write the email now:"""

    return prompt
