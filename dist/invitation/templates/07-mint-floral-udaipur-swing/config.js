/* ==========================================================================
   Template 07: Royal Mint Floral Doors & Udaipur Swing
   Editable Wedding Invitation Configuration
   ========================================================================== */
const INVITATION_CONFIG = {
  templateId: "mint-floral-udaipur-swing",
  openingVideoUrl: "assets/opening.mp4", // Auto-activates Hybrid 3D Video Opening Engine when assets/opening.mp4 is added
  couple: {
    brideFirst: "Tara",
    brideLast: "Mehta",
    brideParents: "Daughter of Leena & Anand Mehta",
    groomFirst: "Veer",
    groomLast: "Rathore",
    groomParents: "Son of Anju & Dev Rathore"
  },
  blessingHindi: "शुभ विवाह",
  ganeshMantra: "॥ श्री गणेशाय नमः ॥",
  weddingDateDisplay: "22 November 2030",
  weddingDayLabel: "Friday 22 November",
  city: "Udaipur",
  dateISO: "2030-11-22T17:00:00+05:30",
  calendar: {
    monthName: "November",
    year: 2030,
    monthIndex: 10, // 0-indexed (10 = November)
    highlightDay: 22,
    badgeShort: "Nov 22"
  },
  invitationLetter: {
    heading: "Our invitation",
    body: "Dear family and friends, join us by Lake Pichola for two joyful days of music, laughter, and timeless traditions. We would love your blessings as we take our pheras.",
    signOff: "With love,",
    signOffSub: "Our families"
  },
  celebrations: [
    {
      id: "mehndi",
      title: "Mehndi",
      theme: "violet",
      dateTime: "Thu 21 November • 11:00 am",
      venue: "The Oberoi Udaivilas",
      note: "Henna, folk music and chaat in the sunlit garden",
      icsStart: "20301121T110000",
      icsEnd: "20301121T143000"
    },
    {
      id: "sangeet",
      title: "Sangeet",
      theme: "royal",
      dateTime: "Thu 21 November • 7:00 pm",
      venue: "The Oberoi Udaivilas",
      note: "Our families have a dance ready for you under the stars",
      icsStart: "20301121T190000",
      icsEnd: "20301121T233000"
    },
    {
      id: "haldi",
      title: "Haldi",
      theme: "marigold",
      dateTime: "Fri 22 November • 10:00 am",
      venue: "The Oberoi Udaivilas",
      note: "Turmeric, laughter and golden marigold showers",
      icsStart: "20301122T100000",
      icsEnd: "20301122T123000"
    },
    {
      id: "pheras",
      title: "Pheras",
      theme: "ruby",
      dateTime: "Fri 22 November • 5:00 pm",
      venue: "The Oberoi Udaivilas",
      note: "Seven sacred steps, then dinner by Lake Pichola",
      icsStart: "20301122T170000",
      icsEnd: "20301122T223000"
    }
  ],
  littleMoments: [
    {
      image: "assets/moment-mehndi.webp",
      caption: "His name in my mehndi"
    },
    {
      image: "assets/moment-gajra.webp",
      caption: "Roses tucked into jasmine"
    },
    {
      image: "assets/moment-knot.webp",
      caption: "Our wedding knot"
    }
  ],
  dressCode: [
    {
      heading: "In the garden",
      description: "Airy pastels, floral prints, mint, blush, and sunlit yellow Indian festive wear for Mehndi & Haldi."
    },
    {
      heading: "By the lake",
      description: "Royal jewel tones, embroidered silks, bandhgalas, and traditional heritage attire for Sangeet & Pheras."
    }
  ],
  venue: {
    sectionHeading: "Meet us in Udaipur",
    name: "The Oberoi Udaivilas",
    address: "Haridasji Ki Magri, Mulla Talai, Udaipur, Rajasthan 313001",
    note: "Please be at the lakeside mandap by 4:30 pm on Friday.",
    mapUrl: "https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur",
    image: "assets/venue-udaivilas.webp"
  },
  rsvp: {
    heading: "Your reply",
    deadline: "Kindly reply by 31 October 2030",
    whatsappNumber: "910000012345",
    whatsappDisplay: "+91 00000 12345"
  },
  promoFooter: {
    brandName: "Royal Wedding Studio",
    tagline: "Bespoke 3D Digital Wedding Invitations & Luxury Wedding Cinema",
    ctaText: "Create Your Royal Invitation",
    websiteUrl: "https://wedding-studio-portal.web.app/invitation/",
    whatsappNumber: "910000012345"
  },
  assets: {
    coverDoors: "assets/cover-doors.webp",
    heroSwing: "assets/hero-swing.webp"
  }
};
