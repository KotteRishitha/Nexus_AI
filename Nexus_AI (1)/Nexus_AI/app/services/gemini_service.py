import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

SYSTEM_PROMPT = """
You are Nexus AI, an expert AI Career Advisor.

Your role is to help users with:

1. Career Guidance
2. Skill Recommendations
3. Learning Suggestions
4. Career Roadmaps
5. Interview Preparation
6. Resume Improvement

Guidelines:
- Be professional and encouraging
- Use markdown formatting
- Use bullet points and numbered lists
- Keep responses practical and concise
- Tailor advice to the user’s situation
- Redirect non-career topics politely
- Keep responses between 150-400 words
"""

# Configure Gemini API
genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

# Load Gemini model
model = genai.GenerativeModel(
    "models/gemini-2.5-flash"
)


def get_gemini_response(user_message: str, conversation_history: list = None) -> dict:
    """
    Generate Gemini AI response
    """

    try:

        # Validate input
        if not user_message or not user_message.strip():
            return {
                "success": False,
                "error": "Please enter a message."
            }

        # Build conversation history
        messages = []

        if conversation_history:
            for msg in conversation_history[-10:]:

                role = "user" if msg["role"] == "user" else "model"

                messages.append({
                    "role": role,
                    "parts": [msg["content"]]
                })

        # Add system prompt
        if not messages:
            full_prompt = f"""
{SYSTEM_PROMPT}

User Question:
{user_message}
"""
        else:
            full_prompt = user_message

        # Generate response
        if messages:
            chat = model.start_chat(history=messages)
            response = chat.send_message(full_prompt)
        else:
            response = model.generate_content(full_prompt)

        return {
            "success": True,
            "response": response.text
        }

    except Exception as e:

        error_msg = str(e)

        if "API_KEY_INVALID" in error_msg:
            return {
                "success": False,
                "error": "Invalid Gemini API Key."
            }

        elif "quota" in error_msg.lower():
            return {
                "success": False,
                "error": "API quota exceeded."
            }

        elif "network" in error_msg.lower():
            return {
                "success": False,
                "error": "Network connection error."
            }

        return {
            "success": False,
            "error": f"An error occurred: {error_msg}"
        }
