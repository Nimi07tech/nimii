/**
 * ===================================================================
 * MASTER CONFIGURATION & CONTENT SETTINGS
 * ===================================================================
 * Easily edit all text, messages, PIN, photos, letters, and songs here!
 */

export const CONFIG = {
  // --- SECRET ENTRANCE ---
  secretPin: '030107', // Unlock code specified in prompt
  recipientName: 'Princess',
  senderName: 'Yours Forever',

  // --- PAGE 1: SECRET PIN INVITATION ---
  scene1: {
    badge: 'EXCLUSIVE INVITATION',
    title: 'Happy Birthday',
    subtitle: 'to my favourite person ❤️',
    instruction: 'Enter our secret 6-digit date code to unlock your surprise',
    placeholderLockText: 'LOCKED WITH LOVE',
    errorMessage: 'That’s not quite right, my love... try our special date ❤️',
  },

  // --- PAGE 2: CINEMATIC REVEAL ---
  scene2: {
    lines: [
      'Someone truly special has arrived… ✨',
      'Loading our sweetest memories… 📸',
      'Collecting your brightest smiles… 🌸',
      'Preparing your magical birthday surprise… 💖',
    ],
    revealTitle: 'Happiest Birthday, Princess ❤️',
    subReveal: 'Every single moment with you is my favorite memory ✨',
    photo: '/assets/photos/gallery4.jpeg',
  },

  // --- PAGE 3: MEMORY BALLOONS ---
  scene3: {
    title: 'Memory Balloons',
    subtitle: 'Click each balloon to reveal what makes you so special ❤️',
    celebrationText: 'Every little thing about you is pure magic. ❤️',
    balloons: [
      {
        id: 1,
        symbol: '🧸',
        symbolName: 'Teddy Bear',
        color: '#E8A598',
        photo: '/assets/photos/balloon1.jpeg',
        caption: 'The way your eyes light up with pure tenderness and grace. You carry an effortless beauty that makes everything around you brighter. ❤️',
        date: 'Pure Elegance ✨',
      },
      {
        id: 2,
        symbol: '🎀',
        symbolName: 'Ribbon',
        color: '#D4AF37',
        photo: '/assets/photos/balloon2.jpeg',
        caption: 'Your sweet, contagious laughter that instantly melts away all my worries. Your radiant smile is my favorite sight in the entire world. ✨',
        date: 'That Irresistible Laugh 🌸',
      },
      {
        id: 3,
        symbol: '💖',
        symbolName: 'Heart',
        color: '#C53050',
        photo: '/assets/photos/balloon3.jpeg',
        caption: 'In your gentle presence, I find endless warmth and peace. You are breathtakingly gorgeous, deeply caring, and my greatest treasure. ❤️',
        date: 'My Comfort & Heartbeat 🕊️',
      },
      {
        id: 4,
        symbol: '🌸',
        symbolName: 'Flower',
        color: '#F48FB1',
        photo: '/assets/photos/balloon4.jpeg',
        caption: 'The prettiest girl with the kindest, purest soul. Everything about who you are makes you one of a kind and forever unforgettable. 💖',
        date: 'My Forever Princess 👑',
      },
    ],
  },

  // --- PAGE 4: 3D MEMORY GALLERY ---
  scene4: {
    title: 'Our Memories',
    subtitle: 'Drag or swipe to explore our favorite photos ✨',
    uploadBtnText: 'Upload Her Photo 📸',
    defaultPhotos: [
      {
        id: 'p1',
        url: '/assets/photos/gallery1.jpeg',
      },
      {
        id: 'p2',
        url: '/assets/photos/gallery2.jpeg',
      },
      {
        id: 'p3',
        url: '/assets/photos/gallery3.jpeg',
      },
      {
        id: 'p4',
        url: '/assets/photos/gallery4.jpeg',
      },
      {
        id: 'p5',
        url: '/assets/photos/gallery5.jpeg',
      },
    ],
  },

  // --- PAGE 5: LETTERS FOR YOU ---
  scene5: {
    title: 'Letters For You',
    subtitle: 'Click an envelope to open and read with love ❤️',
    letters: [
      {
        id: 1,
        title: 'To The Girl Who Changed My World',
        tag: 'Letter I • You & Me',
        envelopeIcon: '💌',
        body: `My dearest Princess,

From the moment you came into my life, everything took on a softer, brighter glow. You have this quiet, gentle way of turning ordinary days into something extraordinary just by being yourself. 

Thank you for your warmth, your sweetness, your playful teasing, and the effortless way you make me smile even on the longest days. Today isn't just about celebrating another year of your life; it’s about celebrating the miracle that is you.

Happy Birthday to my favourite person in the entire universe. ❤️`,
      },
      {
        id: 2,
        title: 'The Little Things We Share',
        tag: 'Letter II • Whispers & Coffee',
        envelopeIcon: '🕊️',
        body: `My love,

People often search the whole world looking for grand adventures, but with you, I realized true happiness is found in the quietest, simplest moments. 

It's in the way we share silent glances across a crowded room, the late-night talks that feel like they only lasted five minutes, the funny jokes only we understand, and the comfort of just sitting beside you without needing to say anything at all. 

Being next to you feels like home. Wherever you are, that is where I want to be. ❤️`,
      },
      {
        id: 3,
        title: 'My Forever Promise To You',
        tag: 'Letter III • Always & Forever',
        envelopeIcon: '✨',
        body: `My heart,

As you turn another page in your life today, I want to make a simple, sincere promise to you:

I promise to stand by you through every high and every low, through sunny exciting milestones and quiet, ordinary Tuesdays. I will always cheer for your dreams, hold your hand when you're tired, and remind you of how deeply cherished and loved you are every single day.

You are my peace, my joy, and my greatest blessing.

Forever and always yours, with all my love. ❤️`,
      },
    ],
  },

  // --- PAGE 6: ROMANTIC MUSIC ROOM ---
  scene6: {
    title: 'Romantic Music Room',
    subtitle: 'Our favorite melodies wrapped in golden light ✨',
    songs: [
      {
        id: 1,
        title: 'Perfect',
        artist: 'Ed Sheeran',
        duration: '4:23',
        coverColor: 'linear-gradient(135deg, #721422, #D4AF37)',
        src: '/assets/audio/perfect.mp3',
      },
      {
        id: 2,
        title: 'I Wanna Be Yours',
        artist: 'Arctic Monkeys',
        duration: '3:04',
        coverColor: 'linear-gradient(135deg, #2D0A14, #E8A598)',
        src: '/assets/audio/iwannabeyours.mp3',
      },
      {
        id: 3,
        title: 'Under The Influence',
        artist: 'Chris Brown',
        duration: '3:04',
        coverColor: 'linear-gradient(135deg, #4A0E1C, #9B111E)',
        src: '/assets/audio/undertheinfluence.mp3',
      },
    ],
  },

  // --- PAGE 7: OUR STORY TIMELINE ---
  scene7: {
    title: 'Our Story',
    subtitle: 'A journey worth remembering ✨',
    milestones: [
      {
        label: 'The First Hello',
        emoji: '👋',
        subtitle: 'Where it all began…',
        story: `It was in the past lab — you were sitting right next to me, close enough that I could have said something, but I was too caught in the moment to find any words. The screens glowed, the room buzzed quietly around us, but none of it really mattered. All I noticed was you — the way you sat, the way you focused, effortlessly calm in a room full of noise. I don't know if you even glanced my way that day. But that was it. That was the moment I first saw you, and something quietly changed inside me that I still haven't been able to explain.`,
      },
      {
        label: 'The Canteen Corner',
        emoji: '☕',
        subtitle: 'Our little world at a simple table…',
        story: `It was never really about the food, the drinks, or the noisy hall around us. It was about sitting across from you, watching your eyes light up when you laughed, sharing secret smiles over steaming glasses of tea, and talking for hours until time simply melted away. In that simple canteen corner, without either of us even realising it, ordinary everyday moments turned into the most cherished memories of my life.`,
      },
      {
        label: 'Our First Laugh',
        emoji: '😄',
        subtitle: 'The joke only we understand…',
        story: `There's a particular kind of laughter that belongs only between two people — unbothered, unfiltered, and completely its own language. We found ours early, and it has never left. Even now, a single look across a room is enough. Our shared humour became a quiet home we built together, one silly moment at a time.`,
      },
    ],
  },

  // --- PAGE 8: COLLECT 20 HEARTS GAME ---
  scene8: {
    title: 'Collect 20 hearts to unlock a secret 💗',
    targetHearts: 20,
    startButtonText: 'Start Game 💗',
    secretTitle: 'You Collected All My Hearts! 💖',
    secretMessage: 'You collected every single heart… but you already have the most important one: mine. ❤️\n\nEvery moment with you is a gift, and watching you smile is my favourite thing in the whole world. Happy Birthday, my love! ✨',
    nextHint: 'There’s one last magical surprise waiting for you…',
    unlockButtonText: 'Unlock Final Surprise 🎂',
  },

  // --- PAGE 9: CUT THE CAKE ---
  scene9: {
    title: 'Cut the Cake',
    subtitle: 'Drag the knife across the cake 🔪❤️',
    instructionBefore: 'Drag across the cake to slice it 💕',
    instructionAfter: 'You cut the first slice together 🥰',
    revealMessage: 'Here is to sharing every slice of life, every laugh, and every sweet moment together. You make life infinitely sweeter. Happy Birthday, my love! 🍰❤️',
    nextButtonText: 'See Final Message ✨',
  },

  // --- PAGE 10: FINAL ROMANTIC ENDING ---
  scene10: {
    heading: 'Forever & Always, My Favorite Person ❤️',
    paragraph: `You are the person I want to share my happiest moments with, the person I look for when something good happens, and the person I want beside me when life gets difficult.\n\nSomehow, among billions of people, my heart chose you. ❤️\n\nAnd honestly… I'd choose you again and again. 🫶🏻`,
    finalSignature: 'Yours, now and always. 💖',
    replayButtonText: 'Replay Our Journey ↺',
  },
};
