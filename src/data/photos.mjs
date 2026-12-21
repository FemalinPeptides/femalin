// Photographs used across the site. They live in src/assets/img/photos and are
// 1920 × 1080 unless an entry gives its own width and height. `pos` is the point of the picture to keep in view when it is
// cropped to fill a wide space; `arch` is the same for the tall arched windows. (These are CSS
// object-position values: 0% keeps the left or top edge, 100% the right or bottom edge.)
// All but one are dark, evening pictures with the subject on the right, so words set over
// them are white; `vialsBoxes` is the one on a white background.

export const photos = {
  friendsThree: {
    file: 'friends-three.webp',
    alt: 'Three women in black and burgundy silk pyjamas standing close and laughing together in a softly lit room',
    pos: '84% 28%',
    arch: '81% 28%',
  },
  eveningTea: {
    file: 'evening-tea.webp',
    alt: 'A woman with dark hair holding a glass cup of tea in an armchair, with a full moon in the window behind her',
    pos: '70% 32%',
    arch: '68% 34%',
  },
  portraitBrunette: {
    file: 'portrait-brunette.webp',
    alt: 'A woman with long dark wavy hair in a black silk shirt, smiling softly in warm evening light',
    pos: '92% 30%',
    arch: '88% 32%',
  },
  portraitRedhead: {
    file: 'portrait-redhead.webp',
    alt: 'A woman with long red hair in a black silk shirt, smiling in warm golden light',
    pos: '76% 28%',
    arch: '74% 30%',
  },
  friendsFour: {
    file: 'friends-four.webp',
    alt: 'Four women in silk pyjamas sitting together and laughing in a candlelit room',
    pos: '50% 28%',
    arch: '43% 30%',
  },
  conversation: {
    file: 'conversation.webp',
    alt: 'Two women talking over cups of tea at a black marble table in the evening',
    pos: '38% 32%',
    arch: '39% 35%',
  },
  community: {
    file: 'community.webp',
    w: 1040,
    h: 1300,
    alt: 'Three women in silk pyjamas laughing together over cups of tea at an evening gathering',
    pos: '50% 30%',
    arch: '50% 30%',
  },
  boxBlossom: {
    file: 'box-blossom.webp',
    alt: 'A black and gold Femalin Peptides box on a black marble plinth, with red blossom, a gold ribbon and a glass molecule model',
    pos: '90% 50%',
    arch: '86% 50%',
  },
  vialsBoxes: {
    file: 'vials-boxes.webp',
    alt: 'Black and gold Femalin Peptides boxes and vials on white marble, with a gold ribbon and a sprig of red blossom',
    pos: '86% 55%',
    arch: '81% 55%',
  },
  giftBox: {
    file: 'gift-box.webp',
    alt: 'An open black Femalin Peptides box holding two vials, beside a closed box, a gold ribbon and red blossom on black marble',
    pos: '40% 50%',
    arch: '40% 50%',
  },
  vialsTrio: {
    file: 'vials-trio.webp',
    alt: 'Three black and gold Femalin Peptides vials on black marble steps, with red blossom, a gold ribbon and candles',
    pos: '71% 50%',
    arch: '69% 50%',
  },
  // The gold "F" is brand artwork with nothing to describe, so it carries no alt text.
  goldMark: { file: 'gold-mark.webp', alt: '', pos: '86% 50%', arch: '81% 50%' },
};

export const PHOTO_W = 1920;
export const PHOTO_H = 1080;
