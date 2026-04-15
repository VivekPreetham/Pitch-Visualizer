from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import os
import requests
import base64
from urllib.parse import quote
from groq import Groq

# Load environment variables
load_dotenv()

app = FastAPI(
    title="Pitch Visualizer API",
    description="High-performance engine for narrative segmentation and image generation.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Groq Client
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Pydantic model updated to accept the style parameter from the frontend
class StoryRequest(BaseModel):
    narrative: str
    style: str = "Cinematic" # Default fallback if none is provided

def generate_image_pollinations(prompt: str) -> str:
    """Fetches an image from Pollinations and returns it as a Base64 string."""
    api_key = os.getenv("POLLINATIONS_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Pollinations API key is missing.")
        
    encoded_prompt = quote(prompt)
    url = f"https://gen.pollinations.ai/image/{encoded_prompt}?width=1024&height=512&model=flux"
    
    headers = {
        "Authorization": f"Bearer {api_key}"
    }
    
    response = requests.get(url, headers=headers)
    
    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail="Image generation failed.")
        
    # Convert image bytes to Base64 so Next.js can display it instantly
    img_b64 = base64.b64encode(response.content).decode("utf-8")
    return f"data:image/jpeg;base64,{img_b64}"

@app.get("/api/health")
async def health_check():
    return {"status": "operational", "message": "API is live."}

@app.post("/api/generate-panel")
async def generate_panel(request: StoryRequest):
    """
    Takes a single sentence/scene and a style, uses Groq to engineer a visual prompt, 
    and uses Pollinations to generate the image.
    """
    try:
        # 1. Prompt Engineering via Groq with dynamic style injection
        system_instruction = f"""You are an expert AI artist prompt engineer. 
        Take the following narrative sentence and convert it into a highly descriptive, vivid prompt for an image generation model. 
        Keep it under 50 words. Focus on visual details, lighting, and composition. 
        CRITICAL: You must enforce the overall art style as: {request.style}. 
        Ensure the style keywords are prominent in the final prompt."""

        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": system_instruction
                },
                {
                    "role": "user",
                    "content": request.narrative
                }
            ],
            model="llama-3.1-8b-instant", # Updated active model
            temperature=0.7,
        )
        
        engineered_prompt = chat_completion.choices[0].message.content
        
        # 2. Image Generation via Pollinations
        image_data = generate_image_pollinations(engineered_prompt)
        
        return {
            "original_text": request.narrative,
            "engineered_prompt": engineered_prompt,
            "image_base64": image_data
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))