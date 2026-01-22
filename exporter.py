"""
Export module - generates Excel output files.
Optimized for email campaign management.
"""
import pandas as pd
from pathlib import Path
from datetime import datetime


def export_to_excel(
    emails_df: pd.DataFrame,
    output_path: str = None,
    include_timestamp: bool = True
) -> str:
    """
    Export generated emails to Excel file.

    Args:
        emails_df: DataFrame with generated emails
        output_path: Optional custom output path
        include_timestamp: Whether to include timestamp in filename

    Returns:
        Path to the generated Excel file
    """
    if output_path is None:
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S') if include_timestamp else ''
        filename = f"midastoy_emails_{timestamp}.xlsx" if timestamp else "midastoy_emails.xlsx"
        output_path = filename

    # Reorder columns for better readability
    column_order = [
        'email',
        'contact_name',
        'identity',
        'follow_up_number',
        'subject',
        'send_date',
        'send_time',
        'day_of_week',
        'email_content'
    ]

    # Only include columns that exist
    columns = [col for col in column_order if col in emails_df.columns]
    df_export = emails_df[columns].copy()

    # Rename columns for better readability in Excel
    column_names = {
        'email': 'Email',
        'contact_name': 'Contact Name',
        'identity': 'Audience Type',
        'follow_up_number': 'Phase',
        'subject': 'Subject Line',
        'send_date': 'Send Date',
        'send_time': 'Send Time',
        'day_of_week': 'Day',
        'email_content': 'Email Body'
    }
    df_export = df_export.rename(columns=column_names)

    # Export to Excel with formatting
    with pd.ExcelWriter(output_path, engine='openpyxl') as writer:
        df_export.to_excel(writer, index=False, sheet_name='Emails')

        # Get workbook and worksheet for formatting
        workbook = writer.book
        worksheet = writer.sheets['Emails']

        # Adjust column widths
        column_widths = {
            'A': 30,  # Email
            'B': 18,  # Contact Name
            'C': 15,  # Audience Type
            'D': 8,   # Phase
            'E': 40,  # Subject Line
            'F': 12,  # Send Date
            'G': 10,  # Send Time
            'H': 12,  # Day
            'I': 60,  # Email Body
        }

        for col, width in column_widths.items():
            if col in worksheet.column_dimensions:
                worksheet.column_dimensions[col].width = width

        # Enable text wrapping for email body column
        from openpyxl.styles import Alignment
        email_body_col = len(columns)  # Last column
        for row in range(2, len(df_export) + 2):
            cell = worksheet.cell(row=row, column=email_body_col)
            cell.alignment = Alignment(wrap_text=True, vertical='top')

    print(f"Successfully exported {len(emails_df)} emails to: {output_path}")
    return output_path


def export_summary(emails_df: pd.DataFrame) -> dict:
    """
    Generate a summary of the exported emails.

    Args:
        emails_df: DataFrame with generated emails

    Returns:
        Summary statistics dict
    """
    summary = {
        'total_emails': len(emails_df),
        'unique_customers': emails_df['email'].nunique(),
        'by_identity': emails_df.groupby('identity').size().to_dict(),
        'by_follow_up': emails_df.groupby('follow_up_number').size().to_dict(),
        'date_range': {
            'earliest': emails_df['send_date'].min(),
            'latest': emails_df['send_date'].max()
        }
    }

    # Add day distribution
    if 'day_of_week' in emails_df.columns:
        summary['by_day'] = emails_df.groupby('day_of_week').size().to_dict()

    return summary
