import React, { createContext, useContext, useState, ReactNode } from "react";
import type {
  AppContextType,
  UploadedImage,
  AnalysisResult,
  ListingData,
  Location,
} from "../types";

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [analysisResults, setAnalysisResults] = useState<{
    claude: AnalysisResult | null;
    gemini: AnalysisResult | null;
  }>({
    claude: null,
    gemini: null,
  });
  const [selectedResult, setSelectedResult] = useState<
    "claude" | "gemini" | null
  >(null);
  const [selectedListing, setSelectedListing] = useState<ListingData | null>(
    null
  );
  const [listingUrl, setListingUrl] = useState<string | null>(null);
  const [location, setLocation] = useState<Location | null>(null);

  const addImage = (image: UploadedImage) => {
    setImages((prev) => [...prev, image]);
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const replaceImage = (id: string, newImage: UploadedImage) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? newImage : img))
    );
  };

  const selectResult = (result: "claude" | "gemini", listing: ListingData) => {
    setSelectedResult(result);
    setSelectedListing(listing);
  };

  const resetState = () => {
    setImages([]);
    setAnalysisResults({ claude: null, gemini: null });
    setSelectedResult(null);
    setSelectedListing(null);
    setListingUrl(null);
  };

  return (
    <AppContext.Provider
      value={{
        images,
        analysisResults,
        selectedResult,
        selectedListing,
        listingUrl,
        location,
        setImages,
        addImage,
        removeImage,
        replaceImage,
        setAnalysisResults,
        selectResult,
        setListingUrl,
        setLocation,
        resetState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
