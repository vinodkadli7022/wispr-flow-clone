Wispr Flow Clone

A cross-platform voice-to-text desktop application built with Tauri, React, and Deepgram.

 Project Overview

This project is a functional clone of Wispr Flow’s core workflow: fast, low-latency voice-to-text transcription.

The application captures audio from the user’s microphone, streams it in real time to Deepgram’s Nova-2 speech recognition model via WebSocket, and displays transcribed text as the user speaks.
The focus of this project is functionality, clean architecture, and real-time AI integration, rather than pixel-perfect UI replication.

 Tech Stack

Framework: Tauri
 (v2) – lightweight cross-platform desktop framework

Frontend: React
 + TypeScript
 + Vite

Styling: Tailwind CSS

Speech-to-Text: Deepgram API
 (Nova-2, real-time streaming)

Icons: Lucide React

 Architecture & Key Decisions
1. Tauri over Electron

Tauri was chosen over Electron to minimize application size and resource usage.
Unlike Electron, which bundles a full Chromium instance, Tauri leverages the OS’s native WebView (WebView2 / WebKit), resulting in faster startup and a significantly smaller binary.

2. Audio & Transcription Pipeline

Audio Capture: Uses the Web Audio API (AudioContext) to capture raw PCM audio from the microphone.

Streaming: Audio chunks are streamed directly to Deepgram’s real-time WebSocket endpoint (wss://api.deepgram.com/v1/listen).

Separation of Concerns: Audio capture and Deepgram WebSocket logic are encapsulated inside a custom useVoiceToText hook, keeping UI components clean and declarative.

3. State Management

In line with the assignment guidelines, the application relies on React’s built-in useState and useEffect.
More advanced state libraries were intentionally avoided to keep the codebase simple and maintainable.

 Known Limitations

Native Desktop Build
The evaluation environment did not include the Rust toolchain (cargo), so the native Tauri desktop binary could not be compiled.
The application currently runs in web development mode (npm run dev).
The codebase remains fully compatible with Tauri and will build as a native app once Rust is available.

Global Push-to-Talk
Push-to-talk is implemented as an in-app control.
System-wide global hotkeys would require Tauri’s globalShortcut plugin and an active Rust backend.

Browser Permissions
In web mode, microphone access is handled by the browser.
In a native Tauri build, permissions are managed at the OS level.

 Setup & Running
Prerequisites

Node.js (v18+)

Rust (only required for building the native desktop app)

Installation
git clone <repository-url>
cd wispr-flow-clone
npm install

Configuration

Create a .env file in the project root:

VITE_DEEPGRAM_API_KEY=YOUR_DEEPGRAM_API_KEY


 The .env file is intentionally not committed.
Refer to .env.example for the required format.

Running the Application

Web / Browser Mode (for evaluation):

npm run dev


Open: http://localhost:1420

Native Desktop Mode (requires Rust):

npm run tauri dev

🧪 Usage

Launch the application

Click the Settings (⚙️) icon to enter your Deepgram API key

Click the Microphone button to start recording

Speak clearly — transcription appears in near real time

Click Stop to end recording

Use the Copy button to copy the transcript to the clipboard