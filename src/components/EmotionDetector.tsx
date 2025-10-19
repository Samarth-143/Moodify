'use client';

import { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';
import { motion } from 'framer-motion';

interface EmotionDetectorProps {
  onEmotionDetected: (emotion: string) => void;
}

export default function EmotionDetector({ onEmotionDetected }: EmotionDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);

  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models')
        ]);
        setModelsLoaded(true);
      } catch (error) {
        console.error('Error loading models:', error);
      }
    };

    loadModels();

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startVideo = async () => {
    if (!videoRef.current || !modelsLoaded) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
      setIsDetecting(true);
    } catch (error) {
      console.error('Error accessing webcam:', error);
      alert('Could not access the camera. Please make sure it is connected and permissions are granted.');
    }
  };

  const stopVideo = () => {
    if (!videoRef.current?.srcObject) return;

    const stream = videoRef.current.srcObject as MediaStream;
    stream.getTracks().forEach(track => track.stop());
    videoRef.current.srcObject = null;
    setIsDetecting(false);
  };

  const captureAndDetectEmotion = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    try {
      const displaySize = {
        width: videoRef.current.videoWidth,
        height: videoRef.current.videoHeight
      };

      canvasRef.current.width = displaySize.width;
      canvasRef.current.height = displaySize.height;

      const context = canvasRef.current.getContext('2d');
      if (!context) return;

      context.drawImage(videoRef.current, 0, 0, displaySize.width, displaySize.height);

      const detections = await faceapi
        .detectSingleFace(canvasRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions();

      if (detections) {
        const emotions = detections.expressions;
        const entries = Object.entries(emotions);
        if (entries.length > 0) {
          const dominantEmotion = entries.reduce<[string, number]>(
            (a, b) => (a[1] > b[1] ? a : b),
            entries[0]
          )[0];

          onEmotionDetected(dominantEmotion);

          const resizedDetections = faceapi.resizeResults(detections, displaySize);
          faceapi.draw.drawFaceExpressions(canvasRef.current, resizedDetections);

          // Flash effect
          context.fillStyle = 'rgba(255, 255, 255, 0.5)';
          context.fillRect(0, 0, displaySize.width, displaySize.height);
        } else {
          onEmotionDetected('');
        }
      } else {
        onEmotionDetected('');
      }
    } catch (error) {
      console.error('Error in emotion detection:', error);
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="relative bg-gray-100 rounded-lg overflow-hidden">
        <video 
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full"
        />
        <canvas 
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full"
        />
        {isDetecting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute bottom-4 left-1/2 transform -translate-x-1/2"
          >
            <button 
              onClick={captureAndDetectEmotion}
              className="bg-white hover:bg-gray-100 text-gray-800 font-semibold py-2 px-6 rounded-full shadow-lg transition-all duration-200 flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
              </svg>
              Capture Mood
            </button>
          </motion.div>
        )}
      </div>

      <div className="mt-4 flex justify-center gap-4">
        <button 
          onClick={startVideo}
          disabled={isDetecting || !modelsLoaded}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg shadow-md disabled:opacity-50 transition-all duration-200"
        >
          Start Camera
        </button>
        <button 
          onClick={stopVideo}
          disabled={!isDetecting}
          className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg shadow-md disabled:opacity-50 transition-all duration-200"
        >
          Stop Camera
        </button>
      </div>

      {!modelsLoaded && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mt-4 text-gray-600"
        >
          Loading emotion detection models...
        </motion.p>
      )}
    </div>
  );
}