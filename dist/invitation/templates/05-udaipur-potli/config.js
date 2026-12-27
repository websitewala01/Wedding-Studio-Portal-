/* ==========================================================================
   Template 05 — Royal Udaipur Potli & Lake Pichola
   Modular Configuration (Editable via Invitation Studio)
   ========================================================================== */
const INVITATION_CONFIG = {
  templateId: "05-udaipur-potli-lake-pichola",
  openingVideoUrl: "assets/opening.mp4", // Populated with "assets/opening.mp4" once compressed 3D video is added
  couple: {
    brideFirst: "Mira",
    brideFull: "Mira Kapoor",
    brideParents: "Daughter of Kavita & Anand Kapoor",
    groomFirst: "Kabir",
    groomFull: "Kabir Sethi",
    groomParents: "Son of Anjali & Rajiv Sethi",
    monogram: "M & K",
    city: "Udaipur",
    monthYear: "FEBRUARY 2027",
    weddingDateISO: "2027-02-14T16:30:00+05:30",
    weddingDateDisplay: "Sunday, 14 February 2027",
    baraatTime: "Baraat at 4:30 pm · Pheras at sunset",
    rsvpDeadline: "24 January 2027"
  },
  venue: {
    name: "Jagmandir Island Palace",
    subtitle: "Lake Pichola, Udaipur, Rajasthan",
    mapsUrl: "https://maps.google.com/?q=Jagmandir+Island+Palace+Udaipur",
    note: "Boat transfers depart from Rameshwar Ghat, City Palace jetty 30 minutes prior to each celebration."
  },
  events: [
    {
      id: "mehendi",
      title: "Mehendi",
      dateTime: "12 Feb · 4:00 pm",
      location: "Garden Courtyard",
      icon: "🌿",
      details: "Afternoon henna artistry, folk melodies, refreshing coolers & floral swings by the garden fountain."
    },
    {
      id: "haldi",
      title: "Haldi",
      dateTime: "13 Feb · 10:30 am",
      location: "Sun Courtyard",
      icon: "🌼",
      details: "Marigold petals, turmeric blessings, dhol beats & sunlit courtyard festivities."
    },
    {
      id: "sangeet",
      title: "Sangeet",
      dateTime: "13 Feb · 7:00 pm",
      location: "Lake Terrace",
      icon: "🥁",
      details: "An evening of music, choreographed performances, cocktails & starlit dancing over Lake Pichola."
    },
    {
      id: "wedding",
      title: "Wedding",
      dateTime: "14 Feb · 4:30 pm",
      location: "Jagmandir Courtyard",
      icon: "🔥",
      details: "Royal Baraat procession followed by sacred Varmala & Pheras at sunset under the marble pavilions."
    }
  ],
  wardrobe: [
    {
      event: "Mehendi",
      theme: "Garden greens",
      swatches: ["#5C7A63", "#8FA893", "#D8E2D5"],
      tip: "Breezy sage, pistachio & emerald kurtas, lehengas or floral drapes with comfortable juttis."
    },
    {
      event: "Haldi",
      theme: "Marigold & ivory",
      swatches: ["#E5A823", "#F4CE6A", "#FBF5E6"],
      tip: "Sunlit mustard, marigold yellow & warm ivory cottons or light silks ready for flower showers."
    },
    {
      event: "Sangeet",
      theme: "Midnight & berry",
      swatches: ["#1F2A56", "#7A1E43", "#C75A7B"],
      tip: "Glamorous deep navy, wine, berry & shimmer indo-western ensembles built for the dance floor."
    },
    {
      event: "Wedding",
      theme: "Blush & gold",
      swatches: ["#E8B7B9", "#C99A5B", "#F6E7DC"],
      tip: "Regal pastel blush, champagne, rose-gold & heritage handloom weaves for the lakeside pheras."
    }
  ],
  moments: [
    {
      src: "assets/couple-walk.webp",
      caption: "Walking hand-in-hand through the sunlit courtyards of Udaipur"
    },
    {
      src: "assets/couple-hands.webp",
      caption: "Every promise woven in mehendi, pearls & forever"
    },
    {
      src: "assets/udaipur-hero.webp",
      caption: "Where Lake Pichola meets our new beginning"
    }
  ],
  rsvp: {
    whatsappNumber: "910000012345"
  },
  studioPromo: {
    brand: "Royal Wedding Studio",
    tagline: "Luxury Interactive 3D Wedding Invitations",
    url: "https://wedding-studio-portal.web.app/invitation/",
    whatsappNumber: "910000012345",
    whatsappDisplay: "+91 00000 12345"
  }
};
