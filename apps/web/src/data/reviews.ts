// SAMPLE reviews, written for the demo and labelled as such on the page. Replace them with real ones from your own
// guests (with their permission), or empty the list: the section then disappears. Never publish invented reviews.

export interface Review {
  villa: string; // slug
  author: string;
  date: string; // YYYY-MM
  text: string;
  sample?: boolean;
}

// Where the reviews can be checked, e.g. { name: "Airbnb", url: "https://airbnb.com/h/your-listing" }.
export const reviewSource: { name: string; url: string } | null = null;

export const reviews: Review[] = [
  { villa: "villa-alba", author: "Sample guest A", date: "2026-09", sample: true, text: "This is placeholder text for a guest review. A real one might mention the vineyard at sunset, the long table on the porch, or how easy it was to check in online." },
  { villa: "casa-marea", author: "Sample guest B", date: "2026-08", sample: true, text: "This is placeholder text for a guest review. Short ones work well too." },
  { villa: "villa-alba", author: "Sample guest C", date: "2026-06", sample: true, text: "This is placeholder text for a guest review. Copy the guest's own words, in the language they wrote them, and don't edit them." },
];
