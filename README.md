#  The Pitch Visualizer

The Pitch Visualizer is an AI-powered, full-stack application designed to transform sales narratives into compelling, multi-panel visual storyboards. It automates the creative bottleneck of manual design by intelligently deconstructing text into key moments and generating high-quality visual aids.

##  Key Features
- **Narrative Segmentation:** Algorithmically breaks down long paragraphs into distinct, logical scenes.
- **Intelligent Prompt Engineering:** Uses a Llama 3.1 LLM (via Groq) to "supercharge" basic text into vivid, descriptive prompts for the image model.
- **Visual Consistency:** Maintains a unified aesthetic across all panels by appending style-specific constraints to the AI generation logic.
- **User-Selectable Styles:** Allows users to choose from various artistic styles (e.g., Cinematic, Cyberpunk, Minimalist Vector) before generation.
- **Dynamic UI:** A modern Next.js interface where the storyboard appears panel-by-panel in real-time.
- **Export to PDF:** Professional-grade storyboard exporting for easy sharing and presentation.

##  Technical Stack
- **Frontend:** Next.js, Tailwind CSS, TypeScript
- **Backend:** Python, FastAPI (Asynchronous processing)
- **Libraries:** html2canvas, jspdf (for PDF generation)
- **AI Models:** - **Text Processing:** Groq (Llama-3.1-8b-instant)
- **Image Generation:** Pollinations.ai (Flux Engine)

##  Setup & Installation

### 1. Backend (FastAPI)
Navigate to the backend directory and set up your environment:
```bash
cd backend
python -m venv venv
source venv/bin/activate # On Windows: venv\Scripts\activate
pip install fastapi uvicorn groq requests python-dotenv pydantic
```

**Configure Environment Variables:**
Create a `.env` file in the `backend` folder and add your API keys:
```env
GROQ_API_KEY=your_groq_api_key_here
POLLINATIONS_API_KEY=your_pollinations_api_key_here
```

**Run the Backend:**
```bash
uvicorn app:app --reload
```

### 2. Frontend (Next.js)
Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
npm install
```

**Run the Frontend:**
```bash
npm run dev
```
*The application will be live at http://localhost:3000*

## 🧠 Methodology & Design Choices
The core of this project lies in **Intelligent Prompt Engineering**. Instead of sending raw user text directly to an image generation model, we utilize a secondary LLM as an "Art Director." 

1. **Segmentation:** The system parses the user's narrative into independent scenes.
2. **Expansion:** Each scene is processed by Llama 3.1, which expands a simple sentence into a ~50-word visually descriptive prompt, focusing on lighting, composition, and specific artistic style keywords.
3. **Execution:** The expanded prompt is sent to the Flux model for image generation.
4. **Cohesion:** By injecting the same style constraints into every prompt in the series, the application ensures the resulting storyboard feels like a single, unified project rather than a collection of random images.
```
