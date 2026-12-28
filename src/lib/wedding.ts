/**
 * EVERYTHING YOU NEED TO CUSTOMISE LIVES HERE.
 * The names, date and venue below are samples: replace them with the real details.
 * Photographs are files in public/media (groom, bride, gallery-1 … gallery-7).
 */
export const WEDDING = {
  bride: { name: 'Amaya', parents: 'Daughter of Mr. & Mrs. Perera', photo: '/media/bride.webp' },
  groom: { name: 'Kavindu', parents: 'Son of Mr. & Mrs. Fernando', photo: '/media/groom.webp' },

  dateText: 'Saturday, 20 November 2027',
  timeText: 'Ceremony at 4.00 PM',
  /** Words written in lights on the first screen: rows on phones, rows on wide screens */
  opening: { tall: ['Wedding', 'Invitation'], wide: ['Wedding Invitation'] },

  /** Background song (public/media/song.m4a). Its licence asks for this credit; replace both together. */
  songCredit: { text: 'Music: “Stay (for this Moment)” by unreal_dm feat. Snowflake, CC BY 3.0', url: 'https://ccmixter.org/files/unreal_dm/30909' },

  /** Countdown target, Sri Lanka time (+05:30) */
  startsAt: '2027-11-20T16:00:00+05:30',

  /** Shown on the invitation card when the link has no guest name */
  defaultGuest: 'Family & Friends',

  /** art: arrival | ceremony | rings | reception | dinner | farewell */
  events: [
    { name: 'Arrival of Guests', time: '3.30 PM', art: 'arrival' },
    { name: 'Wedding Ceremony', time: '4.00 PM', art: 'ceremony' },
    { name: 'Ring Exchange', time: '4.45 PM', art: 'rings' },
    { name: 'Wedding Reception', time: '6.30 PM', art: 'reception' },
    { name: 'Dinner', time: '8.00 PM', art: 'dinner' },
    { name: 'Farewell', time: '10.30 PM', art: 'farewell' },
  ],

  venue: {
    name: 'Paradise Inn Bolgoda',
    address: '67 Meegahawatte Rd, Piliyandala 10300',
    /** Paste the venue's own Google Maps link here */
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Paradise+Inn+Bolgoda%2C+67+Meegahawatte+Rd%2C+Piliyandala+10300',
  },

  gallery: [
    { src: '/media/gallery-1.webp', w: 1100, h: 865, alt: 'Close together under strings of lights' },
    { src: '/media/gallery-2.webp', w: 1000, h: 1304, alt: 'The couple against a sunset sky' },
    { src: '/media/gallery-3.webp', w: 900, h: 1202, alt: 'Laughing, cheek to cheek' },
    { src: '/media/gallery-4.webp', w: 1100, h: 733, alt: 'A quiet moment in golden light' },
    { src: '/media/gallery-5.webp', w: 900, h: 1125, alt: 'Smiling, almost a kiss' },
    { src: '/media/gallery-6.webp', w: 780, h: 779, alt: 'Eyes closed, leaning in' },
    { src: '/media/gallery-7.webp', w: 900, h: 1174, alt: 'Beneath an arch of lights' },
  ],

  maxGuests: 6,
} as const;

export type EventArt = (typeof WEDDING.events)[number]['art'];
