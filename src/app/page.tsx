'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const EmotionDetector = dynamic(() => import('@/components/EmotionDetector'), {
  ssr: false
});
const MusicRecommendation = dynamic(() => import('@/components/MusicRecommendation'), {
  ssr: false
});

export default function Home() {
  const [emotion, setEmotion] = useState<string>('');

  const handleEmotionDetected = (detectedEmotion: string) => {
    console.log('Emotion detected in parent:', detectedEmotion);
    setEmotion(detectedEmotion);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600">
              Welcome to Moodify
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Your AI-Powered Music Therapy Companion that understands your emotions 
              and creates the perfect soundtrack for your mood.
            </p>
          </div>
          
          <div className="mb-12 bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-semibold mb-6 text-center">Emotion Detection</h2>
            <EmotionDetector onEmotionDetected={handleEmotionDetected} />
          </div>

          <div className="text-center mb-8">
            <div className="inline-block bg-white rounded-full px-6 py-3 shadow-md">
              <p className="text-2xl font-semibold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                {emotion 
                  ? `Current Mood: ${emotion.charAt(0).toUpperCase() + emotion.slice(1)}`
                  : 'Waiting for emotion detection...'}
              </p>
            </div>
          </div>
          
          {emotion && <MusicRecommendation emotion={emotion} />}
        </div>
      </div>
    </main>
  );
}