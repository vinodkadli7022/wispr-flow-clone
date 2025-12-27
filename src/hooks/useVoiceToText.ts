import { useState, useRef, useCallback, useEffect } from 'react';

type VoiceToTextState = 'idle' | 'connecting' | 'listening' | 'error';

interface UseVoiceToTextReturn {
    isRecording: boolean;
    transcript: string;
    startRecording: () => Promise<void>;
    stopRecording: () => void;
    state: VoiceToTextState;
    error: string | null;
}

export function useVoiceToText(apiKey: string): UseVoiceToTextReturn {
    const [state, setState] = useState<VoiceToTextState>('idle');
    const [transcript, setTranscript] = useState('');
    const [error, setError] = useState<string | null>(null);

    const socketRef = useRef<WebSocket | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
            // Send close frame
            socketRef.current.send(JSON.stringify({ type: 'CloseStream' }));
            socketRef.current.close();
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setState('idle');
    }, []);

    const startRecording = useCallback(async () => {
        if (!apiKey) {
            setError("API Key is required");
            return;
        }
        setError(null);
        setState('connecting');

        try {
            // 1. Get Audio Stream
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            // 2. Setup WebSocket
            // Using raw WebSocket for direct control and avoiding SDK browser compat issues if any

            // Note: We use MediaRecorder strategies. Deepgram supports container detection.

            const wsUrl = `wss://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&interim_results=true`;
            const socket = new WebSocket(wsUrl, ['token', apiKey]);
            socketRef.current = socket;

            socket.onopen = () => {
                setState('listening');

                // Start MediaRecorder
                const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
                mediaRecorderRef.current = mediaRecorder;

                mediaRecorder.addEventListener('dataavailable', (event) => {
                    if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
                        socket.send(event.data);
                    }
                });

                mediaRecorder.start(250); // Send chunks every 250ms
            };

            socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    // Handle transcript
                    if (data.channel?.alternatives?.[0]) {
                        const alt = data.channel.alternatives[0];
                        // We can append or replace. For "interim_results", we get updates.
                        // If final=true, it's a committed sentence.

                        // Simple accumulation strategy for now:
                        if (data.is_final) {
                            setTranscript(prev => prev + " " + alt.transcript);
                        } else {
                            // For interim, we could show it but we need a way to combine it with confirmed text.
                            // For this MVP let's just show final results to avoid UI flickering logic complexity 
                            // OR simplistic approach: transcript + interim
                            // Let's just stick to final for stability first.
                        }
                    }
                } catch (e) {
                    console.error("Deepgram parsing error", e);
                }
            };

            socket.onclose = () => {
                if (state === 'listening') setState('idle');
            };

            socket.onerror = (err) => {
                console.error("WebSocket error", err);
                setError("Connection error");
                setState('error');
            };

        } catch (err: any) {
            console.error("Microphone error", err);
            setError(err.message || "Could not access microphone");
            setState('error');
        }
    }, [apiKey, state]);

    // Clean up on unmount
    useEffect(() => {
        return () => {
            // stopRecording(); // Don't auto-stop on every render, but on unmount yes.
            // We can't easily call startRecording's cleanup here without closure issues.
            // relying on refs in stopRecording makes it safe.
            if (socketRef.current) socketRef.current.close();
            if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
        };
    }, []);

    return {
        isRecording: state === 'listening' || state === 'connecting',
        transcript,
        startRecording,
        stopRecording,
        state,
        error
    };
}
