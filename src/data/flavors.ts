import { assetUrl } from '../utils/assetUrl';

export const flavors = [
  {
    id: 'chili',
    name: 'Original Smoked Chili',
    short: 'Smoked Chili',
    color: '#c45a4a',
    image: assetUrl('/provided/chili.png'),
    notes: 'Smoked chili, roasted habanero, and raw honey.',
  },
  {
    id: 'verde',
    name: 'Smoked Garlic Verde',
    short: 'Garlic Verde',
    color: '#8aa56a',
    image: assetUrl('/provided/verde.png'),
    notes: 'Charred tomatillo, jalapeño, and smoked garlic.',
  },
  {
    id: 'mango',
    name: 'Mango Ghost',
    short: 'Mango Ghost',
    color: '#e0a04a',
    image: assetUrl('/provided/mango.png'),
    notes: 'Alphonso mango, bhut jolokia, and fresh ginger.',
  },
  {
    id: 'scorpion',
    name: 'Scorpion Sting',
    short: 'Scorpion Sting',
    color: '#c4473d',
    image: assetUrl('/provided/scorpion.png'),
    notes: 'Trinidad scorpion, roasted red pepper, and aged vinegar.',
  },
  {
    id: 'bourbon',
    name: 'Smoked Bourbon BBQ',
    short: 'Bourbon BBQ',
    color: '#8a4a32',
    image: assetUrl('/provided/bourbon.png'),
    notes: 'Kentucky bourbon, blackstrap molasses, and chipotle.',
  },
] as const;

export const providedShots = {
  triple: assetUrl('/provided/triple.png'),
  lineup: assetUrl('/provided/lineup.png'),
} as const;

export type FlavorId = (typeof flavors)[number]['id'];
