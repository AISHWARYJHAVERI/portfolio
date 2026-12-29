/**
 * The story behind each project, keyed by its page slug. Written by hand, so the
 * site reads like a portfolio and not like a list of repositories.
 * Projects without an entry fall back to their short description.
 */
export type CaseStudy = {
  /** Screenshot of the running app, in public/shots. */
  image?: string;
  problem: string;
  built: string;
  result: string;
};

export const caseStudies: Record<string, CaseStudy> = {
  wishlist: {
    image: "/shots/wishlist.webp",
    problem: "To know if a price is fair, you have to open several stores and work out which listings are really the same product.",
    built: "You take a photo or type a rough note. The app identifies the exact product, searches Amazon.in, Flipkart and Google Shopping together, and drops accessories, wrong sizes and used items.",
    result: "The lowest, average and highest price appear next to yours. A photo takes about 10 seconds, and there is no sign-up.",
  },
  "ellynt-ai-qc-check": {
    image: "/shots/ellynt-ai-qc-check.webp",
    problem: "Every motherboard on the line needs the same 22 checks, and each result has to be traceable to a board and an operator.",
    built: "A tablet app that scans the board’s barcode and walks the operator through the inspection one point at a time.",
    result: "Inspections sync across tablets as they happen and export to Excel for reporting.",
  },
  "honeybunny-events": {
    image: "/shots/honeybunny-events.webp",
    problem: "An event team juggles guest lists, RSVPs, airport pick-ups, crew call times and budgets, usually in different places.",
    built: "One workspace per event covering all of it, with roles for the team and a private RSVP link for each guest.",
    result: "Guests reply without an account and their answers land straight in the guest list. 72 security tests check who can read and change what.",
  },
  "verve-ai": {
    image: "/shots/verve-ai.webp",
    problem: "Practising interview answers alone gives you no follow-up questions and no feedback.",
    built: "A mock interview room that reads questions aloud, listens to your answer and asks about what you left out. The scoring runs in the browser, so answers don’t go to a scoring server.",
    result: "You finish with a score, notes on every answer and a 7-day practice plan.",
  },
  "qr-app": {
    image: "/shots/qr-app.webp",
    problem: "Giving everyone at an organisation a QR code means typing records in one by one, then formatting labels to print.",
    built: "A dashboard that imports people from Excel or CSV, lets you match the columns and preview the rows, then creates a code for each person.",
    result: "A spreadsheet becomes a set of print-ready QR labels, with separate access for admins.",
  },
  "qr-scan": {
    problem: "The codes made in QR App needed a quick way to be scanned and recorded.",
    built: "A browser scanner that decodes the camera feed on a background thread, so the screen stays smooth at 25 frames a second.",
    result: "Every scan is logged, and admins can search, filter by time slot and correct entries.",
  },
  vendorbridge: {
    problem: "Procurement passes through quotes, approvals, orders and invoices, and each step depends on the last.",
    built: "One system that takes a request from vendor quotation to approval, purchase order and invoice.",
    result: "Vendors, approvals and paperwork sit in a single place.",
  },
  "ai-based-crop-recommendation": {
    problem: "The crop that suits the soil isn’t always the one that pays.",
    built: "A model that reads soil nutrients, pH, temperature, humidity and rainfall, then weighs suitable crops against market prices.",
    result: "A ranked list of crops by both fit and expected profit. Built for a hackathon.",
  },
};
