"""
Configuration module for email content generation tool.
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# AI Provider settings
AI_PROVIDER = os.getenv("AI_PROVIDER", "openai")  # "openai", "gemini", or "deepseek"

# OpenAI settings
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

# Gemini settings
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")

# DeepSeek settings (free tier available)
DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
DEEPSEEK_MODEL = os.getenv("DEEPSEEK_MODEL", "deepseek-chat")

# Groq settings (FREE - recommended)
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

# Identity types (audience segments)
IDENTITY_TYPES = [
    "customers",           # 常规散客
    "brick & mortar",      # 实体店
    "online seller",       # 线上卖家
    "side hustler"         # 副业卖家
]

# Follow-up email intervals (days from start date)
FOLLOW_UP_INTERVALS = [1, 3, 5]

# Required columns in input file
REQUIRED_COLUMNS = ["email", "identity", "contact_name"]
