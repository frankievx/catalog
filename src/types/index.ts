export interface UploadedImage {
  id: string;
  data: string; // base64
  mimeType: string;
  file: File;
}

export type Condition = "New" | "Like New" | "Good" | "Fair";

export interface AnalysisResult {
  title: string;
  price: number;
  category: string;
  condition: Condition;
  tags: string[];
  description: string;
  confidence: number;
  details: {
    brand: string;
    model: string;
    materials: string[];
    dimensions: string;
    defects: string[];
  };
}

export interface ListingData {
  title: string;
  price: number;
  category: string;
  condition: Condition;
  tags: string[];
  description: string;
}

export interface Location {
  city: string;
  state: string;
  zipCode: string;
  country?: string;
}

export interface AppState {
  // Upload step
  images: UploadedImage[];

  // Review step
  analysisResults: {
    claude: AnalysisResult | null;
    gemini: AnalysisResult | null;
  };

  selectedResult: "claude" | "gemini" | null;
  selectedListing: ListingData | null;

  // Post step
  listingUrl: string | null;

  // Location
  location: Location | null;
}

export interface AppContextType extends AppState {
  setImages: (images: UploadedImage[]) => void;
  addImage: (image: UploadedImage) => void;
  removeImage: (id: string) => void;
  replaceImage: (id: string, newImage: UploadedImage) => void;
  setAnalysisResults: (results: {
    claude: AnalysisResult | null;
    gemini: AnalysisResult | null;
  }) => void;
  selectResult: (result: "claude" | "gemini", listing: ListingData) => void;
  setListingUrl: (url: string) => void;
  setLocation: (location: Location) => void;
  resetState: () => void;
}
