from dotenv import load_dotenv
import os
import google.generativeai as genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

print("Loaded Key:", api_key)

genai.configure(api_key=api_key)

# List available models
for m in genai.list_models():
    print(m.name)

# Use correct model
model = genai.GenerativeModel("models/gemini-2.5-flash")

response = model.generate_content("Hello")

print(response.text)