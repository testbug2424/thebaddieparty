/*
 * Event configuration — edit this file, not the HTML.
 * Everything a host is likely to change lives here.
 */
window.INVITE_CONFIG = {
  // Cover gate. Compared case- and space-insensitively.
  // NOTE: this is a client-side gate — it keeps casual visitors out, it is not security.
  passcode: 'UNTAMED',

  // true  = each baddie card is a scratch-off: guests rub away the CLASSIFIED silhouette to reveal her photo and name
  // false = photos, nicknames and names shown straight away
  surpriseMode: true,

  // true = shows a "Reset submission" button after submitting (for testing only).
  // Set to false before sharing the link.
  testMode: false,

  event: {
    date: '16 December 2026',
    day: 'Wednesday',
    time: '12.30 PM',
    venue: 'The Ester Lair',
    // Street address shown under the venue name (optional).
    address: 'Natural Soaps Sdn Bhd, Pasir Gudang, Johor',
    // Exact Google Maps link: open the place in Google Maps → Share → Copy link
    // (e.g. https://maps.app.goo.gl/xxxx). Takes priority over `address`.
    // If both are empty the OPEN MAPS button is hidden — better than a wrong pin.
    mapsUrl: 'https://www.google.com/maps?um=1&ie=UTF-8&fb=1&gl=my&sa=X&geocode=KVFfh4J6FdoxMV1MFRSht5a0&daddr=PLO+428,+Jalan+Besi+1,+Kawasan+Perindustrian+Pasir+Gudang,+81700+Pasir+Gudang,+Johor+Darul+Ta%27zim',
    rsvpBy: 'Wednesday, 9 December'
  },

  // RSVP backend. Leave empty to store answers only in the guest's own browser
  // (the host will NOT receive them). See docs/rsvp-google-sheet.md.
  rsvpEndpoint: 'https://script.google.com/macros/s/AKfycbwRF-QZkTORGVdDznB2oT3bvpk92L0hH47XxFTLvLSHggzwrR2oJp8g_7EPVNFJ-JJzCA/exec',

  // Host's WhatsApp number, country code first, digits only (e.g. '60123456789').
  // When set, submitting opens WhatsApp with the guest's answer ready to send to this number.
  // Works with or without rsvpEndpoint.
  whatsappNumber: '601124198132',

  // The anthem: starts when the guest taps UNLOCK on the cover (phones only allow sound after a tap)
  // and keeps playing through the invitation. A round button turns it off and on.
  // audioUrl = the song file in the repo (anyone can download it from the public repo: see README).
  // Empty, or if the file fails to load = Apple's official 30-second preview of title + artist.
  // loop: false = play once (the sound button plays it again); true = repeat. audioUrl and title '' = no music.
  song: { title: 'Maneater', artist: 'Nelly Furtado', audioUrl: 'assets/maneater.mp3', loop: false },

  poisons: {
    A: { name: 'Seoul Savage', dish: 'Yangnyeom chicken with garlic asparagus and rice', photo: 'assets/poisons/seoul-savage.jpg' },
    B: { name: 'Tuscan Temptress', dish: 'Creamy Tuscan butter chicken with rice and spicy garlic broccoli', photo: 'assets/poisons/tuscan-temptress.jpg' }
  },

  // photo  = shown when surpriseMode is false.
  // shadow = faceless silhouette painted on the scratch-off foil when surpriseMode is true.
  baddies: [
    { nick: 'Isz Nadia', name: 'Nadia', role: 'Queen of the Den', photo: 'assets/baddies/nadia.jpg', shadow: 'assets/baddies/nadia-shadow.jpg' },
    { nick: 'Mimi Fang', name: 'Syamimi', role: 'The Pocket Panther', photo: 'assets/baddies/mimi.jpg', shadow: 'assets/baddies/mimi-shadow.jpg' },
    { nick: 'Frankie Blaze', name: 'Franline', role: 'The Spotlight Tigress', photo: 'assets/baddies/frankie.jpg', shadow: 'assets/baddies/frankie-shadow.jpg' },
    { nick: 'Mira Purr', name: 'Amira', role: 'The Velvet Claw', photo: 'assets/baddies/mira.jpg', shadow: 'assets/baddies/mira-shadow.jpg' },
    { nick: 'Tifa Prowl', name: 'Atifah', role: 'The List Lioness', photo: 'assets/baddies/tifa.jpg', shadow: 'assets/baddies/tifa-shadow.jpg' },
    { nick: 'Ida Riot', name: 'Syahidah', role: 'The Laughing Leopard', photo: 'assets/baddies/syah.jpg', shadow: 'assets/baddies/syah-shadow.jpg' }
  ]
};
