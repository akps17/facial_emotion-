
# Project Manifest: VisionID - Face Recognition AI

This document serves as a "mental map" of the project for AI models to understand the current state, architecture, and feature set.

## 1. Project Identity
- **Name**: VisionID
- **Niche**: Sophisticated Facial Analysis & Biometric ID system.
- **Language Focus**: Primarily Burmese (Myanmar) for UI labels and AI responses.
- **Aesthetic**: High-tech, Cyberpunk, "Glassmorphism" (Zinc-900, Cyan-400, White/5 borders).

## 2. Technical Stack
- **Frontend**: React (ESM), Tailwind CSS, FontAwesome.
- **AI (Remote)**: `@google/genai` using `gemini-3-flash-preview` for deep analysis and identity matching.
- **AI (Local)**: `face-api.js` via CDN for zero-latency face tracking, landmark mapping, and emotion graphing.
- **Storage**: Browser `localStorage` for profile persistence.
- **Fonts**: Inter (UI) + Pyidaungsu/Padauk (Burmese).

## 3. Core Functions & Features
### A. Real-time Monitoring (`CameraView.tsx`)
- **Local Face Detection**: Uses `tinyFaceDetector`.
- **Landmark Mapping**: Real-time 68-point facial landmark visualization with cyan markers.
- **Emotion Graphing**: Real-time visualization of 7 emotions (Neutral, Happy, Sad, Angry, Fearful, Disgusted, Surprised).
- **Scanner UI**: Animated scan lines, corner brackets, and pulse effects.

### B. Face ID Recognition & Registry (REFINED)
- **AI-Driven Matching**: When a face is scanned, Gemini is provided with the registry context (Names & Descriptions) to perform visual verification.
- **Profile Persistence**: Users register faces with names.
- **Identification Feedback**: If Gemini detects a match, the UI displays the registered name and highlights the profile in the registry gallery.
- **Matching Logic**: Returns the existing ID if confidence >90% based on visual feature matching via Gemini prompt instructions.

### C. Deep Biometric Analysis (`geminiService.ts`)
- **Multimodal Input**: Sends base64 image data to Gemini.
- **Structured Output**: Returns JSON matching the `FaceAnalysis` interface.
- **Burmese Translation**: Prompt-engineered to return specific attributes (Emotion, Gender, Landmarks, Description) in natural Burmese.
- **Granular Age Estimation**: Provides specific age brackets (e.g., 18-24, 25-34).

### D. Analytics Dashboard (`AnalysisResults.tsx`)
- **Matched Identity Badge**: Shows the name of a recognized person with a high-tech animation.
- **Confidence Meter**: Visual progress bar for AI certainty.
- **Landmark Details**: Specific status for Eyes, Nose, and Mouth.

## 4. Current State & File Structure
- `App.tsx`: Controls capture flow and passes `registeredProfiles` to Gemini for matching.
- `services/geminiService.ts`: Identity matching logic integrated into the main analysis prompt.
- `components/AnalysisResults.tsx`: Displays recognition results and "Welcome Back" UI.

## 5. Key Data Schema
```typescript
interface RegisteredProfile {
  id: string; // Persistent UUID
  name: string;
  description: string; // Visual features for AI matching
  imageUrl: string;
  timestamp: number;
}
```
