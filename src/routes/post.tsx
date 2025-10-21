import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { Button } from "../components/ui/button";

export const Route = createFileRoute("/post")({ component: PostStep });

type PostingStatus = "waiting" | "posting" | "success" | "error";

function PostStep() {
  const { selectedListing, images, listingUrl, setListingUrl, resetState } =
    useApp();
  const navigate = useNavigate();
  const [status, setStatus] = useState<PostingStatus>("waiting");
  const [statusMessage, setStatusMessage] = useState(
    "Please login to Facebook in the browser window"
  );
  const [error, setError] = useState<string | null>(null);
  const [canContinue, setCanContinue] = useState(false);

  useEffect(() => {
    // If no selected listing, redirect to review
    if (!selectedListing || images.length === 0) {
      navigate({ to: "/review" });
    }
  }, [selectedListing, images]);

  const handleContinue = async () => {
    setStatus("posting");
    setStatusMessage("Uploading images...");
    setError(null);

    try {
      // First, detect location
      const locationResponse = await fetch("/api/location");
      let location = null;

      if (locationResponse.ok) {
        location = await locationResponse.json();
      }

      // Change status message
      setTimeout(() => setStatusMessage("Creating listing..."), 2000);

      const response = await fetch("/api/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing: {
            ...selectedListing,
            images: images.map((img) => ({
              data: img.data.split(",")[1],
              mimeType: img.mimeType,
            })),
          },
          location: location || {
            city: "Unknown",
            state: "Unknown",
            zipCode: "00000",
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || "Failed to create listing");
      }

      const data = await response.json();

      if (data.success) {
        setListingUrl(data.listingUrl);
        setStatus("success");
        setStatusMessage("Successfully posted to Facebook Marketplace!");
      } else {
        throw new Error(data.error || "Posting failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setStatus("error");
    }
  };

  const handleRetry = () => {
    setStatus("waiting");
    setStatusMessage("Please login to Facebook in the browser window");
    setError(null);
    setCanContinue(false);
  };

  const handleEditListing = () => {
    navigate({ to: "/review" });
  };

  const handlePostAnother = () => {
    resetState();
    navigate({ to: "/" });
  };

  if (status === "waiting") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            </div>

            <h1 className="text-2xl font-bold text-white mb-4">
              Facebook Login Required
            </h1>

            <p className="text-gray-400 mb-8">{statusMessage}</p>

            <div className="space-y-4">
              <p className="text-sm text-gray-500">
                A browser window will open for you to login to Facebook. Once
                logged in, click Continue below to proceed with posting.
              </p>

              <div className="flex gap-3 justify-center">
                <Button
                  variant="outline"
                  onClick={handleEditListing}
                  className="min-w-32"
                >
                  Edit Listing
                </Button>
                <Button
                  onClick={() => {
                    setCanContinue(true);
                    handleContinue();
                  }}
                  disabled={!canContinue && false} // For POC, allow immediate continue
                  className="bg-cyan-500 hover:bg-cyan-600 min-w-32"
                >
                  Continue
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === "posting") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
            </div>

            <h1 className="text-2xl font-bold text-white mb-4">
              Posting to Facebook Marketplace
            </h1>

            <p className="text-gray-400">{statusMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            </div>

            <h1 className="text-2xl font-bold text-white mb-4">
              {statusMessage}
            </h1>

            {listingUrl && (
              <a
                href={listingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-cyan-400 hover:text-cyan-300 mb-8 underline"
              >
                View your listing
              </a>
            )}

            <div className="mt-8">
              <Button
                onClick={handlePostAnother}
                className="bg-cyan-500 hover:bg-cyan-600"
              >
                Post Another Item
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-8 h-8 text-red-400" />
            </div>

            <h1 className="text-2xl font-bold text-white mb-4">
              Posting Failed
            </h1>

            <p className="text-red-400 mb-8">{error}</p>

            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={handleEditListing}>
                Edit Listing
              </Button>
              <Button
                onClick={handleRetry}
                className="bg-cyan-500 hover:bg-cyan-600"
              >
                Retry
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
