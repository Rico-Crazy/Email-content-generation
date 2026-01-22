"""
File reader module - supports Excel and CSV formats.
"""
import pandas as pd
from pathlib import Path
from config import REQUIRED_COLUMNS, IDENTITY_TYPES


def read_customer_file(file_path: str) -> pd.DataFrame:
    """
    Read customer data from Excel or CSV file.

    Args:
        file_path: Path to the input file (.xlsx, .xls, or .csv)

    Returns:
        DataFrame with customer data

    Raises:
        ValueError: If file format is not supported or required columns are missing
    """
    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    # Read file based on extension
    suffix = path.suffix.lower()
    if suffix in ['.xlsx', '.xls']:
        df = pd.read_excel(file_path)
    elif suffix == '.csv':
        df = pd.read_csv(file_path)
    else:
        raise ValueError(f"Unsupported file format: {suffix}. Please use .xlsx, .xls, or .csv")

    # Normalize column names (strip whitespace, lowercase)
    df.columns = df.columns.str.strip().str.lower()

    # Check required columns
    missing_columns = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing_columns:
        raise ValueError(f"Missing required columns: {missing_columns}. Required: {REQUIRED_COLUMNS}")

    # Validate identity values
    invalid_identities = df[~df['identity'].isin(IDENTITY_TYPES)]['identity'].unique()
    if len(invalid_identities) > 0:
        print(f"Warning: Found unknown identity types: {invalid_identities}")
        print(f"Valid identity types are: {IDENTITY_TYPES}")

    # Clean data
    df['email'] = df['email'].str.strip()
    df['identity'] = df['identity'].str.strip()
    df['contact_name'] = df['contact_name'].fillna('').str.strip()

    # Remove rows with empty email
    df = df[df['email'].str.len() > 0]

    print(f"Successfully loaded {len(df)} customer records from {file_path}")
    return df


def validate_input_file(file_path: str) -> bool:
    """
    Validate that the input file exists and has correct format.

    Args:
        file_path: Path to the input file

    Returns:
        True if valid, raises exception otherwise
    """
    try:
        read_customer_file(file_path)
        return True
    except Exception as e:
        print(f"Validation failed: {e}")
        return False
