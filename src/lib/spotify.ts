import SpotifyWebApi from 'spotify-web-api-node';
import { SpotifyPlaylist, SpotifyTrack, SpotifyRecommendations } from '@/types/spotify';

const spotifyApi = new SpotifyWebApi({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
});

interface MusicAttributes {
  valence?: number;
  energy?: number;
  genres: string[];
}

const emotionToMusicMapping: Record<string, MusicAttributes> = {
  happy: {
    valence: 0.8,
    energy: 0.7,
    genres: ['pop', 'dance', 'happy'],
  },
  sad: {
    valence: 0.3,
    energy: 0.4,
    genres: ['sad', 'acoustic', 'rainy-day'],
  },
  angry: {
    valence: 0.4,
    energy: 0.8,
    genres: ['rock', 'metal', 'intense'],
  },
  neutral: {
    valence: 0.5,
    energy: 0.5,
    genres: ['chill', 'indie', 'focus'],
  },
  surprised: {
    valence: 0.7,
    energy: 0.6,
    genres: ['electronic', 'pop', 'party'],
  },
  disgusted: {
    valence: 0.3,
    energy: 0.7,
    genres: ['punk', 'rock', 'metal'],
  },
  fearful: {
    valence: 0.3,
    energy: 0.4,
    genres: ['ambient', 'classical', 'piano'],
  },
};

export const getRecommendationsForEmotion = async (emotion: string, accessToken: string): Promise<SpotifyRecommendations> => {
  spotifyApi.setAccessToken(accessToken);
  
  const emotionParams = emotionToMusicMapping[emotion.toLowerCase()] || emotionToMusicMapping.neutral;

  try {
    // First, search for playlists related to the emotion
    const playlists = await spotifyApi.searchPlaylists(
      `${emotion} ${emotionParams.genres.join(' ')}`, 
      { limit: 5 }
    );

    // Then, get track recommendations based on the emotion parameters
    const recommendations = await spotifyApi.getRecommendations({
      seed_genres: emotionParams.genres.slice(0, 2),
      target_valence: emotionParams.valence || 0.5,
      target_energy: emotionParams.energy || 0.5,
      limit: 10
    });

    return {
      playlists: playlists.body.playlists?.items as SpotifyPlaylist[] || [],
      tracks: recommendations.body.tracks as SpotifyTrack[] || [],
    };
  } catch (error) {
    console.error('Error getting music recommendations:', error);
    throw error;
  }
};