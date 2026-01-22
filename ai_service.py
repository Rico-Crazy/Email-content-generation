"""
AI Service module - supports OpenAI GPT, Google Gemini, and DeepSeek.
"""
from abc import ABC, abstractmethod
from config import (
    AI_PROVIDER,
    OPENAI_API_KEY, OPENAI_MODEL,
    GEMINI_API_KEY, GEMINI_MODEL,
    DEEPSEEK_API_KEY, DEEPSEEK_MODEL,
    GROQ_API_KEY, GROQ_MODEL
)


class AIService(ABC):
    """Abstract base class for AI services."""

    @abstractmethod
    def generate_email(self, prompt: str) -> str:
        """Generate email content based on prompt."""
        pass


class OpenAIService(AIService):
    """OpenAI GPT service implementation."""

    def __init__(self, api_key: str = None, model: str = None):
        from openai import OpenAI
        self.api_key = api_key or OPENAI_API_KEY
        self.model = model or OPENAI_MODEL

        if not self.api_key:
            raise ValueError("OpenAI API key is required. Set OPENAI_API_KEY in .env file.")

        self.client = OpenAI(api_key=self.api_key)

    def generate_email(self, prompt: str) -> str:
        """Generate email content using OpenAI GPT."""
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system",
                        "content": "You are a professional business email writer. Write concise, persuasive, and professional emails."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.7,
                max_tokens=1000
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            raise RuntimeError(f"OpenAI API error: {e}")


class GeminiService(AIService):
    """Google Gemini service implementation."""

    def __init__(self, api_key: str = None, model: str = None):
        import google.generativeai as genai
        self.api_key = api_key or GEMINI_API_KEY
        self.model = model or GEMINI_MODEL

        if not self.api_key:
            raise ValueError("Gemini API key is required. Set GEMINI_API_KEY in .env file.")

        genai.configure(api_key=self.api_key)
        self.client = genai.GenerativeModel(self.model)

    def generate_email(self, prompt: str) -> str:
        """Generate email content using Google Gemini."""
        try:
            system_prompt = "You are a professional business email writer. Write concise, persuasive, and professional emails.\n\n"
            response = self.client.generate_content(system_prompt + prompt)
            return response.text.strip()
        except Exception as e:
            raise RuntimeError(f"Gemini API error: {e}")


class DeepSeekService(AIService):
    """DeepSeek service implementation (OpenAI-compatible API)."""

    def __init__(self, api_key: str = None, model: str = None):
        from openai import OpenAI
        self.api_key = api_key or DEEPSEEK_API_KEY
        self.model = model or DEEPSEEK_MODEL

        if not self.api_key:
            raise ValueError("DeepSeek API key is required. Set DEEPSEEK_API_KEY in .env file.")

        self.client = OpenAI(
            api_key=self.api_key,
            base_url="https://api.deepseek.com"
        )

    def generate_email(self, prompt: str) -> str:
        """Generate email content using DeepSeek."""
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system",
                        "content": "You are a professional business email writer. Write concise, persuasive, and professional emails."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.7,
                max_tokens=1000
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            raise RuntimeError(f"DeepSeek API error: {e}")


class GroqService(AIService):
    """Groq service implementation (FREE - OpenAI-compatible API)."""

    def __init__(self, api_key: str = None, model: str = None):
        from openai import OpenAI
        self.api_key = api_key or GROQ_API_KEY
        self.model = model or GROQ_MODEL

        if not self.api_key:
            raise ValueError("Groq API key is required. Set GROQ_API_KEY in .env file.")

        self.client = OpenAI(
            api_key=self.api_key,
            base_url="https://api.groq.com/openai/v1"
        )

    def generate_email(self, prompt: str) -> str:
        """Generate email content using Groq (Llama 3.3)."""
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system",
                        "content": "You are a professional business email writer. Write concise, persuasive, and professional emails."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.7,
                max_tokens=1000
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            raise RuntimeError(f"Groq API error: {e}")


def get_ai_service(provider: str = None) -> AIService:
    """
    Factory function to get the appropriate AI service.

    Args:
        provider: "openai", "gemini", "deepseek", or "groq". If None, uses AI_PROVIDER from config.

    Returns:
        AIService instance
    """
    provider = (provider or AI_PROVIDER).lower()

    if provider == "openai":
        return OpenAIService()
    elif provider == "gemini":
        return GeminiService()
    elif provider == "deepseek":
        return DeepSeekService()
    elif provider == "groq":
        return GroqService()
    else:
        raise ValueError(f"Unknown AI provider: {provider}. Use 'openai', 'gemini', 'deepseek', or 'groq'.")
