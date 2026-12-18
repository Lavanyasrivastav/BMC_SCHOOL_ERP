export interface Person { name: string; title: string; heading?: string; message: string }

export const SCHOOL: {
  name: string; short: string; product: string; society: string; tagline: string;
  /** The trust's name exactly as printed at the top of the school's fee receipt book. */
  receiptSociety: string;
  /** Certificate letterhead, as on the school's printed Leaving Certificate. */
  letterhead: { society: string; address: string; udise: string; email: string; mobile: string; signatory: string[]; place: string };
  city: string; address: string; landmark: string;
  phone: string; phoneRaw: string; email: string; website: string;
  classes: string; board: string; medium: string;
  hours: { day: string; time: string }[];
  mapUrl: string;
  social: { instagram: string; instagramHandle: string; youtube: string; youtubeHandle: string; whatsapp: string };
  chairman: Person | null; principal: Person | null;
} = {
  name: "BMC Model School · Demo", short: "BMC", product: "BMC Education",
  society: "Brihanmumbai Municipal Corporation", receiptSociety: "BMC Education · Accounting illustration only",
  tagline: "बृहन्मुंबई महानगरपालिका · शिक्षण विभाग",
  letterhead: { society: "Brihanmumbai Municipal Corporation · Education Department", address: "Mumbai, Maharashtra · Demonstration campus", udise: "DEMO", email: "office@bmc.example", mobile: "", signatory: ["Head Teacher"], place: "Mumbai" },
  city: "Mumbai", address: "Demonstration campus, Mumbai, Maharashtra", landmark: "",
  phone: "", phoneRaw: "", email: "office@bmc.example", website: "",
  classes: "Standards I–X", board: "Maharashtra State Board · Demo", medium: "Marathi / English",
  hours: [], mapUrl: "", social: { instagram: "", instagramHandle: "", youtube: "", youtubeHandle: "", whatsapp: "" },
  chairman: null, principal: null
};
