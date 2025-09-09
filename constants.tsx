
import { TeamStyle } from './types';

export const TEAM_STYLES: Record<string, TeamStyle> = {
  Diamonds: {
    color: 'bg-red-500',
    textColor: 'text-red-500',
    icon: '♦',
  },
  Hearts: {
    color: 'bg-pink-500',
    textColor: 'text-pink-500',
    icon: '♥',
  },
  Spades: {
    color: 'bg-green-500',
    textColor: 'text-green-500',
    icon: '♠',
  },
  Clubs: {
    color: 'bg-blue-500',
    textColor: 'text-blue-500',
    icon: '♣',
  },
  Default: {
    color: 'bg-gray-500',
    textColor: 'text-gray-500',
    icon: '?',
  }
};

export const PLAYBACK_SPEEDS = [1, 5, 10, 25, 50];

export const MAP_STYLES = {
  dark: {
    name: 'Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
  },
  light: {
    name: 'Light',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
  },
  satellite: {
    name: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
  },
  streets: {
    name: 'Streets',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }
};
