/* ==========================================================================
   Template 01: Botanical Sage & Royal Fountain — Editable Configuration
   All copy, dates, events, venue, and media paths are centralized here
   so this template plugs cleanly into the Royal Wedding Studio editor.
   ========================================================================== */
window.BOTANICAL_SAGE_CONFIG = {
  id: "botanical-sage-fountain",
  name: "Botanical Sage & Royal Fountain",
  tagline: "We're getting married",
  groom: {
    name: "Aarav",
    parents: "Son of Mr. Vikram & Mrs. Sunita Rathore",
    credentials: "B.Tech, MBA",
    profession: "Product Architect"
  },
  bride: {
    name: "Meera",
    parents: "Daughter of Mr. Rajesh & Mrs. Kavita Sharma",
    credentials: "MBBS, MD",
    profession: "Pediatrician"
  },
  welcomeMessage:
    "We are honored to welcome you to the Wedding Ceremony of Aarav & Meera. As they begin their journey together in faith, warmth, and love, we thank you for being part of this blessed occasion.",
  weddingDate: {
    displayDate: "November 30, 2026",
    dayOfWeek: "Monday",
    time: "10:00 AM",
    isoStart: "2026-11-30T10:00:00+05:30",
    isoEnd: "2026-11-30T22:00:00+05:30",
    calendarTitle: "Wedding of Aarav & Meera",
    calendarLocation: "Umaid Heritage Courtyard, Jodhpur, Rajasthan"
  },
  gallery: [
    { src: "assets/gallery-1.webp", alt: "Royal courtyard floral reception table" },
    { src: "assets/gallery-2.webp", alt: "Sandstone palace wedding mandap" },
    { src: "assets/gallery-3.webp", alt: "Wedding rings and sage silk ribbon" }
  ],
  timeline: [
    {
      title: "Guest Arrival & Welcome",
      datetime: "Nov 30, 2026 • 10:00 AM",
      note: "Warm royal welcome with refreshments ♥"
    },
    {
      title: "Wedding Ceremony & Pheras",
      datetime: "Nov 30, 2026 • 11:30 AM",
      note: "Your presence and blessings mean a lot."
    },
    {
      title: "Grand Royal Reception",
      datetime: "Nov 30, 2026 • 7:30 PM",
      note: "Dinner, music & evening celebrations under the stars."
    }
  ],
  venue: {
    name: "Umaid Heritage Courtyard",
    address: "Circuit House Road, Jodhpur, Rajasthan",
    mapEmbedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=73.0380%2C26.2750%2C73.0580%2C26.2900&layer=mapnik&marker=26.2809%2C73.0470",
    googleMapsUrl: "https://maps.google.com/?q=Umaid+Bhawan+Palace+Jodhpur+Rajasthan"
  },
  dressCode: {
    women: "Pastel silk saree, floral lehenga, or Indo-western attire in sage, blush, ivory, or champagne.",
    men: "Ivory or sage bandhgala, classic sherwani, or tailored formal suit."
  },
  preWeddingEvents: [
    {
      title: "Mehendi",
      datetime: "Nov 28, 2026 • 4:00 PM",
      location: "At Bride's Residence Courtyard"
    },
    {
      title: "Haldi",
      datetime: "Nov 29, 2026 • 11:00 AM",
      location: "At Poolside Pavilion, Heritage Lawn"
    }
  ],
  transportation:
    "Complimentary shuttle service will be available from Jodhpur Junction & Airport to the venue. First pickup at 8:30 AM.",
  accommodation:
    "Special wedding guest rates are reserved at Heritage Courtyard Suites (5 min from venue). Mention code AARAVMEERA2026 while booking.",
  gifts:
    "Your love, blessings, and presence are the greatest gifts we could ever ask for.",
  whatsappNumber: "910000012345",
  customAudioUrl: "",
  openingVideoUrl: "assets/opening.mp4", // Set to "assets/opening.mp4" to enable 3D pre-rendered video opening
  openingVideoPoster: "assets/door-mobile.webp"
};
