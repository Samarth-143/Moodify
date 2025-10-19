interface Song {
  title: string;
  artist: string;
  mood: string;
  url?: string;
}

const musicDatabase: Song[] = [
  // Happy songs
  { title: "Happy", artist: "Pharrell Williams", mood: "happy" },
  { title: "I Gotta Feeling", artist: "The Black Eyed Peas", mood: "happy" },
  { title: "Walking on Sunshine", artist: "Katrina & The Waves", mood: "happy" },
  
  // Sad songs
  { title: "Someone Like You", artist: "Adele", mood: "sad" },
  { title: "Yesterday", artist: "The Beatles", mood: "sad" },
  { title: "Hurt", artist: "Johnny Cash", mood: "sad" },
  
  // Angry songs
  { title: "Break Stuff", artist: "Limp Bizkit", mood: "angry" },
  { title: "Given Up", artist: "Linkin Park", mood: "angry" },
  { title: "Bulls on Parade", artist: "Rage Against the Machine", mood: "angry" },
  
  // Neutral songs
  { title: "Weightless", artist: "Marconi Union", mood: "neutral" },
  { title: "Somewhere Only We Know", artist: "Keane", mood: "neutral" },
  { title: "Fix You", artist: "Coldplay", mood: "neutral" },
];

export const getMusicRecommendations = (emotion: string): Song[] => {
  const moodMap: { [key: string]: string } = {
    happy: "happy",
    sad: "sad",
    angry: "angry",
    disgusted: "angry",
    fearful: "sad",
    neutral: "neutral",
    surprised: "happy"
  };

  const mappedMood = moodMap[emotion.toLowerCase()] || "neutral";
  return musicDatabase.filter(song => song.mood === mappedMood);
};

export type { Song };