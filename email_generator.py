"""
Email generation core logic module.
Optimized for SMB outreach with smart send time scheduling.
Send times are in US Pacific Time (PST/PDT).
"""
import pandas as pd
from datetime import datetime, timedelta
from typing import List, Dict
from zoneinfo import ZoneInfo
from ai_service import AIService, get_ai_service
from prompts import build_email_prompt, get_subject_line
from config import FOLLOW_UP_INTERVALS

# US Pacific Time Zone
US_PACIFIC = ZoneInfo("America/Los_Angeles")


def get_optimal_send_date(base_date: datetime, days_offset: int) -> datetime:
    """
    Calculate optimal send date in US Pacific Time, avoiding Mondays.
    Best days: Tuesday, Wednesday, Thursday (early morning 7:00 AM PST/PDT).

    Args:
        base_date: Starting date (will be converted to Pacific Time)
        days_offset: Number of days to add

    Returns:
        Optimal send datetime in US Pacific Time
    """
    # Convert to Pacific Time if not already
    if base_date.tzinfo is None:
        pacific_now = datetime.now(US_PACIFIC)
    else:
        pacific_now = base_date.astimezone(US_PACIFIC)

    target_date = pacific_now + timedelta(days=days_offset)

    # If Monday (weekday=0), move to Tuesday
    if target_date.weekday() == 0:
        target_date += timedelta(days=1)
    # If Sunday (weekday=6), move to Tuesday
    elif target_date.weekday() == 6:
        target_date += timedelta(days=2)
    # If Saturday (weekday=5), move to Tuesday
    elif target_date.weekday() == 5:
        target_date += timedelta(days=3)

    # Set to early morning (7:00 AM Pacific Time)
    target_date = target_date.replace(hour=7, minute=0, second=0, microsecond=0)

    return target_date


def generate_emails_for_customer(
    customer: Dict,
    project_advantages: str,
    ai_service: AIService,
    base_date: datetime,
    language: str = "English"
) -> List[Dict]:
    """
    Generate 3 follow-up emails for a single customer.

    Args:
        customer: Customer data dict with email, identity, contact_name
        project_advantages: Product advantages to highlight
        ai_service: AI service instance for generation
        base_date: Base date for calculating send dates
        language: Output language

    Returns:
        List of email records with content, subject, and send dates
    """
    emails = []
    contact_name = customer.get('contact_name', '')
    identity = customer.get('identity', 'customers')

    for i, interval in enumerate(FOLLOW_UP_INTERVALS, start=1):
        # Generate subject line
        subject = get_subject_line(
            identity=identity,
            follow_up_number=i,
            contact_name=contact_name
        )

        # Generate email content
        prompt = build_email_prompt(
            contact_name=contact_name,
            identity=identity,
            project_advantages=project_advantages,
            follow_up_number=i,
            language=language
        )

        try:
            email_content = ai_service.generate_email(prompt)
        except Exception as e:
            email_content = f"[Generation failed: {e}]"

        # Calculate optimal send date (avoid Monday)
        send_datetime = get_optimal_send_date(base_date, interval)

        email_record = {
            'email': customer['email'],
            'contact_name': contact_name,
            'identity': identity,
            'follow_up_number': i,
            'subject': subject,
            'email_content': email_content,
            'send_date': send_datetime.strftime('%Y-%m-%d'),
            'send_time': send_datetime.strftime('%H:%M') + ' PST',
            'day_of_week': send_datetime.strftime('%A')
        }
        emails.append(email_record)

    return emails


def generate_all_emails(
    customers_df: pd.DataFrame,
    project_advantages: str,
    ai_provider: str = None,
    language: str = "English",
    progress_callback=None
) -> pd.DataFrame:
    """
    Generate emails for all customers in the DataFrame.

    Args:
        customers_df: DataFrame with customer data
        project_advantages: Product advantages to highlight
        ai_provider: AI provider to use (openai/gemini/deepseek/groq)
        language: Output language
        progress_callback: Optional callback function for progress updates

    Returns:
        DataFrame with all generated emails
    """
    ai_service = get_ai_service(ai_provider)
    base_date = datetime.now()
    all_emails = []
    total = len(customers_df)

    for idx, (_, customer) in enumerate(customers_df.iterrows()):
        if progress_callback:
            progress_callback(idx + 1, total, customer['email'])
        else:
            print(f"Generating emails for {idx + 1}/{total}: {customer['email']}")

        customer_dict = customer.to_dict()
        emails = generate_emails_for_customer(
            customer=customer_dict,
            project_advantages=project_advantages,
            ai_service=ai_service,
            base_date=base_date,
            language=language
        )
        all_emails.extend(emails)

    return pd.DataFrame(all_emails)
