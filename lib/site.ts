export const site = {
  name: "More Client Time",
  founder: "Milind Kopikar",
  profile: "https://www.linkedin.com/in/kopikar/",
  portrait: "/images/milind-kopikar.webp",
  portraitSmall: "/images/milind-kopikar-small.webp",
  logo: null as string | null,
  socialImage: "/images/social-v2.jpg",
  description:
    "AI consulting, training and implementation for estate planning and estate administration firms. Assess five workflows and estimate time available for clients.",
  url:
    process.env.SITE_URL ||
    (process.env.VERCEL_ENV === "production"
      ? "https://moreclienttime.com"
      : "http://localhost:3000"),
};
