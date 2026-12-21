export const packLooks = [
  {
    id: 'single' as const,
    bg: '#f3cfc2',
    card: '#e8a992',
    glow: '#f7ddd2',
  },
  {
    id: '4-pack' as const,
    bg: '#f0d2a4',
    card: '#e0b06a',
    glow: '#f6e2c4',
  },
  {
    id: '6-pack' as const,
    bg: '#efc4b6',
    card: '#d48974',
    glow: '#f6ddd4',
  },
];

export const experienceState = {
  packIndex: 0,
  inside: 0,
  mode: 'hero' as 'hero' | 'inside' | 'after',
  reducedMotion: false,
};
