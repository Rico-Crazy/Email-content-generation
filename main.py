#!/usr/bin/env python3
"""
Email Content Generation Tool

A CLI tool to generate personalized follow-up emails for customers
using AI (OpenAI GPT, Google Gemini, or DeepSeek).
"""
import argparse
import sys
from pathlib import Path

from file_reader import read_customer_file
from email_generator import generate_all_emails
from exporter import export_to_excel, export_summary
from config import AI_PROVIDER, IDENTITY_TYPES


def get_project_advantages_interactive() -> str:
    """Interactively get project advantages from user input."""
    print("\n" + "=" * 60)
    print("Enter your project/product advantages")
    print("(Press Enter twice to finish)")
    print("=" * 60)

    lines = []
    while True:
        line = input()
        if line == "" and lines and lines[-1] == "":
            break
        lines.append(line)

    advantages = "\n".join(lines[:-1] if lines and lines[-1] == "" else lines)
    return advantages.strip()


def load_advantages_from_file(file_path: str) -> str:
    """Load project advantages from a text file."""
    with open(file_path, 'r', encoding='utf-8') as f:
        return f.read().strip()


def main():
    parser = argparse.ArgumentParser(
        description="Generate personalized follow-up emails for customers using AI",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Interactive mode - enter advantages manually
  python main.py customers.xlsx

  # Use advantages from a text file
  python main.py customers.xlsx --advantages-file advantages.txt

  # Specify AI provider
  python main.py customers.xlsx --provider gemini

  # Custom output file
  python main.py customers.xlsx -o output.xlsx

  # Generate Chinese emails
  python main.py customers.xlsx --language Chinese
        """
    )

    parser.add_argument(
        'input_file',
        help='Input Excel or CSV file with customer data (required columns: email, identity, contact_name)'
    )

    parser.add_argument(
        '-o', '--output',
        help='Output Excel file path (default: generated_emails_<timestamp>.xlsx)'
    )

    parser.add_argument(
        '-p', '--provider',
        choices=['openai', 'gemini', 'deepseek', 'groq'],
        default=None,
        help=f'AI provider to use (default: {AI_PROVIDER} from .env)'
    )

    parser.add_argument(
        '-a', '--advantages-file',
        help='Text file containing project advantages (optional, will prompt interactively if not provided)'
    )

    parser.add_argument(
        '-l', '--language',
        default='English',
        help='Language for generated emails (default: English)'
    )

    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='Validate input file without generating emails'
    )

    args = parser.parse_args()

    # Check input file exists
    if not Path(args.input_file).exists():
        print(f"Error: Input file not found: {args.input_file}")
        sys.exit(1)

    # Read customer data
    print(f"\nReading customer data from: {args.input_file}")
    try:
        customers_df = read_customer_file(args.input_file)
    except Exception as e:
        print(f"Error reading file: {e}")
        sys.exit(1)

    # Show data summary
    print(f"\nCustomer data summary:")
    print(f"  Total customers: {len(customers_df)}")
    print(f"  Identity distribution:")
    for identity in IDENTITY_TYPES:
        count = len(customers_df[customers_df['identity'] == identity])
        if count > 0:
            print(f"    - {identity}: {count}")

    if args.dry_run:
        print("\nDry run completed. Input file is valid.")
        sys.exit(0)

    # Get project advantages
    if args.advantages_file:
        if not Path(args.advantages_file).exists():
            print(f"Error: Advantages file not found: {args.advantages_file}")
            sys.exit(1)
        project_advantages = load_advantages_from_file(args.advantages_file)
        print(f"\nLoaded advantages from: {args.advantages_file}")
    else:
        project_advantages = get_project_advantages_interactive()

    if not project_advantages:
        print("Error: Project advantages cannot be empty")
        sys.exit(1)

    print(f"\nProject advantages preview:")
    print("-" * 40)
    preview = project_advantages[:200] + "..." if len(project_advantages) > 200 else project_advantages
    print(preview)
    print("-" * 40)

    # Confirm before generating
    print(f"\nWill generate {len(customers_df) * 3} emails ({len(customers_df)} customers x 3 follow-ups)")
    confirm = input("Continue? [Y/n]: ").strip().lower()
    if confirm and confirm != 'y':
        print("Cancelled.")
        sys.exit(0)

    # Generate emails
    print("\nGenerating emails...")
    provider = args.provider or AI_PROVIDER
    print(f"Using AI provider: {provider}")

    try:
        emails_df = generate_all_emails(
            customers_df=customers_df,
            project_advantages=project_advantages,
            ai_provider=provider,
            language=args.language
        )
    except Exception as e:
        print(f"Error generating emails: {e}")
        sys.exit(1)

    # Export to Excel
    output_path = export_to_excel(emails_df, args.output)

    # Show summary
    summary = export_summary(emails_df)
    print(f"\nGeneration Summary:")
    print(f"  Total emails generated: {summary['total_emails']}")
    print(f"  Unique customers: {summary['unique_customers']}")
    print(f"  Send date range: {summary['date_range']['earliest']} to {summary['date_range']['latest']}")
    print(f"\nOutput saved to: {output_path}")


if __name__ == '__main__':
    main()
