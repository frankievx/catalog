import { createFileRoute } from "@tanstack/react-router";
import { json } from "@tanstack/react-start";

export const Route = createFileRoute("/api/location")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          // Try to get location from Vercel headers
          const city = request.headers.get("x-vercel-ip-city");
          const region = request.headers.get("x-vercel-ip-country-region");
          const country = request.headers.get("x-vercel-ip-country");

          if (city && region) {
            return json({
              city: decodeURIComponent(city),
              state: region,
              country: country || "US",
              zipCode: "00000", // Vercel doesn't provide zip
            });
          }

          // Fallback: try ipapi.co (free tier)
          const clientIp =
            request.headers.get("x-forwarded-for")?.split(",")[0] ||
            request.headers.get("x-real-ip") ||
            "8.8.8.8";

          const response = await fetch(`https://ipapi.co/${clientIp}/json/`);

          if (!response.ok) {
            throw new Error("Failed to fetch location");
          }

          const data = await response.json();

          return json({
            city: data.city || "San Francisco",
            state: data.region_code || "CA",
            zipCode: data.postal || "94102",
            country: data.country_code || "US",
          });
        } catch (error) {
          console.error("Location API error:", error);
          // Return default location on error
          return json({
            city: "San Francisco",
            state: "CA",
            zipCode: "94102",
            country: "US",
          });
        }
      },
    },
  },
});
