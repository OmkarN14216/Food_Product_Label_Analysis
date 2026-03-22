import google.generativeai as genai
import os

genai.configure(api_key="AIzaSyBNYEFU0OmfSgqUv47amAN8_fXKaVkn4cI")

for m in genai.list_models():
  if 'generateContent' in m.supported_generation_methods:
    print(f"Model Name: {m.name}")
