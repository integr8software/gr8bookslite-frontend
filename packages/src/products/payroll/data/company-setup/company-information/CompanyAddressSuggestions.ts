export type CompanyAddressSearchOption = {
  id: string;
  label: string;
  description: string;
  searchText: string;
  address: {
    country: string;
    region: string;
    province: string;
    city: string;
    barangay: string;
    zip: string;
    street: string;
    houseLotBlock: string;
    houseUnit: string;
    subdivision: string;
  };
};

// Fictional address examples for the frontend preview only.
export const CompanyAddressSearchOptions: CompanyAddressSearchOption[] = [
  {
    id: "demo-makati-office",
    label: "Makati City, Metro Manila",
    description: "Poblacion · Sample business address",
    searchText: "Makati Metro Manila Poblacion Sample Street",
    address: {
      country: "Philippines",
      region: "National Capital Region",
      province: "Metro Manila",
      city: "Makati City",
      barangay: "Poblacion",
      zip: "1210",
      street: "Sample Street",
      houseLotBlock: "Lot 8, Block 2",
      houseUnit: "4th Floor",
      subdivision: "",
    },
  },
  {
    id: "demo-quezon-city-office",
    label: "Quezon City, Metro Manila",
    description: "Bagong Pag-asa · Sample business address",
    searchText: "Quezon City Metro Manila Bagong Pag-asa Sample Avenue",
    address: {
      country: "Philippines",
      region: "National Capital Region",
      province: "Metro Manila",
      city: "Quezon City",
      barangay: "Bagong Pag-asa",
      zip: "1105",
      street: "Sample Avenue",
      houseLotBlock: "Building 2",
      houseUnit: "Unit 301",
      subdivision: "",
    },
  },
  {
    id: "demo-cebu-office",
    label: "Cebu City, Cebu",
    description: "Lahug · Sample business address",
    searchText: "Cebu City Cebu Lahug Sample Road",
    address: {
      country: "Philippines",
      region: "Central Visayas",
      province: "Cebu",
      city: "Cebu City",
      barangay: "Lahug",
      zip: "6000",
      street: "Sample Road",
      houseLotBlock: "Lot 12",
      houseUnit: "2nd Floor",
      subdivision: "",
    },
  },
  {
    id: "demo-davao-office",
    label: "Davao City, Davao del Sur",
    description: "Buhangin · Sample business address",
    searchText: "Davao City Davao del Sur Buhangin Sample Drive",
    address: {
      country: "Philippines",
      region: "Davao Region",
      province: "Davao del Sur",
      city: "Davao City",
      barangay: "Buhangin",
      zip: "8000",
      street: "Sample Drive",
      houseLotBlock: "Block 5, Lot 3",
      houseUnit: "",
      subdivision: "Demo Business Park",
    },
  },
];

export const CompanyAddressProvinceOptions = [
  "Abra",
  "Agusan del Norte",
  "Agusan del Sur",
  "Aklan",
  "Albay",
  "Antique",
  "Apayao",
  "Aurora",
  "Bulacan",
  "Cebu",
  "Davao del Sur",
  "Laguna",
  "Metro Manila",
  "Pampanga",
];

export type CompanyAddressArea = {
  province: string;
  region: string;
  city: string;
  barangays: string[];
  zip: string;
};

export const CompanyAddressAreaOptions: CompanyAddressArea[] = [
  { province: "Metro Manila", region: "National Capital Region", city: "Makati City", barangays: ["Bel-Air", "Poblacion", "San Isidro"], zip: "1210" },
  { province: "Metro Manila", region: "National Capital Region", city: "Quezon City", barangays: ["Bagong Pag-asa", "Batasan Hills", "Commonwealth"], zip: "1105" },
  { province: "Metro Manila", region: "National Capital Region", city: "Manila", barangays: ["Ermita", "Sampaloc", "Santa Cruz"], zip: "1000" },
  { province: "Bulacan", region: "Central Luzon", city: "Malolos", barangays: ["Bulihan", "Longos", "Mojon"], zip: "3000" },
  { province: "Pampanga", region: "Central Luzon", city: "San Fernando", barangays: ["Del Pilar", "San Agustin", "San Jose"], zip: "2000" },
  { province: "Laguna", region: "CALABARZON", city: "Santa Rosa", barangays: ["Balibago", "Dila", "Tagapo"], zip: "4026" },
  { province: "Cebu", region: "Central Visayas", city: "Cebu City", barangays: ["Lahug", "Mabolo", "Santo Niño"], zip: "6000" },
  { province: "Davao del Sur", region: "Davao Region", city: "Davao City", barangays: ["Buhangin", "Poblacion", "Talomo"], zip: "8000" },
];
