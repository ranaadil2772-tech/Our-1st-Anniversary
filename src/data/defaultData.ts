import heroRosesImg from '../assets/images/hero_anniversary_roses_1795953470333.jpg';
import couplePortraitImg from '../assets/images/couple_portrait_default_1795953469609.jpg';
import weddingMomentImg from '../assets/images/story_wedding_moment_1795953470632.jpg';
import finalRosesImg from '../assets/images/final_forever_roses_1795953471574.jpg';
import { AnniversaryState } from '../types/anniversary';

export const DEFAULT_IMAGES = {
  heroBackdrop: heroRosesImg,
  couplePortrait: couplePortraitImg,
  weddingMoment: weddingMomentImg,
  finalBackdrop: finalRosesImg,
};

export const DEFAULT_ANNIVERSARY_STATE: AnniversaryState = {
  texts: {
    introHeadline: 'A Special Surprise For You, Sehrish.',
    introButtonLabel: 'Open Your Gift ❤️',
    heroHeadline: 'Happy First Anniversary My Love',
    husbandName: 'Adil',
    wifeName: 'Sehrish',
    anniversaryDate: '01 December 2026',
    heroSubtitle:
      'Three hundred and sixty-five days of laughter, quiet prayers, shared chai, and building a life wrapped in grace.',
    loveLetterSalutation: 'My Dearest Sehrish,',
    loveLetterBody:
      'One beautiful year has passed, and every moment has become a precious memory. Thank you for being part of my life, for your love, your kindness and all the beautiful moments we share.\n\nI am grateful for our journey and excited for every chapter still waiting for us.\n\nHappy First Anniversary, My Love.',
    loveLetterSignature: 'Forever Yours,\nAdil ❤️',
    secretGiftPrompt: 'Sehrish, I Have Something Special For You.',
    secretGiftTitle: 'A Promise For Every Tomorrow',
    secretGiftMessage:
      'My gift to you is an open invitation: choose any weekend getaway, candlelit dinner, or quiet adventure you dream of next—my heart and my calendar belong to you, today and for every anniversary to come.',
    finalHeading: 'To My Forever Love, Sehrish ❤️',
    finalMessage:
      'One year together, countless memories, and a lifetime of love still ahead. You are a precious part of my life. Happy First Anniversary!',
    finalSignature: 'Forever & Always,\nYour Adil ❤️',
  },
  timeline: [
    {
      id: 'timeline-1',
      title: 'Our Beginning',
      date: 'Before Forever',
      description:
        'Two paths gently guided toward one another. From the very first conversation, there was an unmistakable calm that felt just like coming home.',
      fallbackImage: couplePortraitImg,
    },
    {
      id: 'timeline-2',
      title: 'Our First Memories',
      date: 'Golden Days',
      description:
        'Long talks that turned minutes into hours, shared smiles, and discovering how effortlessly your presence turns ordinary moments into poetry.',
      fallbackImage: heroRosesImg,
    },
    {
      id: 'timeline-4',
      title: 'Our Beautiful Journey',
      date: 'Year One Together',
      description:
        'Every shared morning, late-night drive, celebration, and quiet evening taught us that home is never a place—it is wherever we are together.',
      fallbackImage: finalRosesImg,
    },
    {
      id: 'timeline-5',
      title: 'Our First Anniversary',
      date: '01 December 2026',
      description:
        'One unforgettable year as husband and wife—and the most radiant chapters of our story are still waiting to be written.',
      fallbackImage: couplePortraitImg,
    },
  ],
  gallery: [
    {
      id: 'gallery-1',
      fallbackImage: couplePortraitImg,
      caption: 'Walking hand in hand into golden hour — our favorite quiet moments.',
      date: '2025 · 2026',
    },
    {
      id: 'gallery-2',
      fallbackImage: weddingMomentImg,
      caption: 'The vows, the henna, and the moment our forever officially began.',
      date: '01 December 2025',
    },
    {
      id: 'gallery-3',
      fallbackImage: heroRosesImg,
      caption: 'Candlelight and deep burgundy roses — celebrating a year of grace.',
      date: 'First Year Keepsake',
    },
    {
      id: 'gallery-4',
      fallbackImage: finalRosesImg,
      caption: 'A toast under twilight lights to every tomorrow waiting for us.',
      date: '01 December 2026',
    },
  ],
  reasons: [
    { id: 1, title: 'Your Radiant Smile', message: 'The way your smile lights up the entire room before you even say a single word.' },
    { id: 2, title: 'Your Gentle Kindness', message: 'The quiet warmth and compassion you carry for everyone fortunate enough to know you.' },
    { id: 3, title: 'The Peace In Your Voice', message: 'No matter how long the day has been, hearing your voice brings instant calm to my heart.' },
    { id: 4, title: 'Our Shared Laughter', message: 'Those unscripted moments when we laugh over tiny things until our cheeks hurt.' },
    { id: 5, title: 'How You Care So Deeply', message: 'Every thoughtful detail you notice and remember—from how I take my tea to how I feel.' },
    { id: 6, title: 'Your Unwavering Grace', message: 'The dignity, patience, and poise you carry through every season of life.' },
    { id: 7, title: 'Being My Best Friend', message: 'You are not only my wife, Sehrish—you are my favorite person to tell everything to.' },
    { id: 8, title: 'Your Warm Encouragement', message: 'The way you believe in my dreams even on days when I need an extra spark of courage.' },
    { id: 9, title: 'Quiet Evening Walks', message: 'How a simple walk with your hand in mine feels better than the grandest vacation.' },
    { id: 10, title: 'Your Thoughtful Prayers', message: 'Knowing I am remembered in your duaa is the greatest blessing I will ever know.' },
    { id: 11, title: 'The Way You Listen', message: 'You listen with your whole heart, making me feel truly understood without saying much.' },
    { id: 12, title: 'Your Playful Wit', message: 'That sparkle in your eyes right before you say something clever and disarming.' },
    { id: 13, title: 'Making House A Home', message: 'Every corner feels warmer, softer, and fuller simply because your touch is there.' },
    { id: 14, title: 'Your Strength & Resilience', message: 'How gracefully you handle challenges while keeping love at the center of everything.' },
    { id: 15, title: 'Our Morning Rituals', message: 'Starting each day knowing I get to wake up beside my favorite soul in the world.' },
    { id: 16, title: 'Your Honesty & Trust', message: 'The rare comfort of knowing our hearts are completely safe with one another.' },
    { id: 17, title: 'Celebrating Little Wins', message: 'You turn ordinary weekdays into cherished celebrations just by being enthusiastic.' },
    { id: 18, title: 'Your Beautiful Heart', message: 'Outer beauty fades, yet your inner goodness makes you even lovelier every single day.' },
    { id: 19, title: 'How You Inspire Me', message: 'Loving you makes me want to be a gentler, stronger, and better man every day.' },
    { id: 20, title: 'Choosing Me Forever', message: 'Thank you for saying yes to this journey—our first year is only the beginning.' },
  ],
  moments: [
    {
      id: 'moment-1',
      title: 'The Day We Said Qubool Hai',
      date: '01 December 2025',
      eventTag: 'Wedding Day',
      message:
        'Holding your hand for the very first time as husband and wife while rose petals rained down around us—a memory etched forever in my soul.',
      fallbackImage: weddingMomentImg,
    },
    {
      id: 'moment-2',
      title: 'Our First Golden Hour Together',
      date: 'December 2025',
      eventTag: 'Newlyweds',
      message:
        'Stealing a quiet walk away from the crowd, realizing that after all the planning and anticipation, our real story had finally begun.',
      fallbackImage: couplePortraitImg,
    },
    {
      id: 'moment-3',
      title: 'Candlelit Evenings & Endless Talks',
      date: 'Spring 2026',
      eventTag: 'Quiet Magic',
      message:
        'No fancy occasion needed—just warm lights, two cups of tea, and losing track of time talking about our hopes and dreams.',
      fallbackImage: heroRosesImg,
    },
    {
      id: 'moment-4',
      title: '365 Days Of Us',
      date: '01 December 2026',
      eventTag: 'First Anniversary',
      message:
        'Looking back at every photograph, every smile, and every blessing from our very first year as Adil & Sehrish.',
      fallbackImage: finalRosesImg,
    },
  ],
};
