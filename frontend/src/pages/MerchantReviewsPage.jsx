import React, { useEffect, useState } from "react";
import axios from "axios";
import WordCloudComponent from "../components/WordCloudComponent";
import { useAppBridge } from "../AppBridgeProvider";
import { Redirect } from "@shopify/app-bridge/actions";

const MerchantReviewsPage = ({ shopDomain }) => {
  const app = useAppBridge(); // ✅ AppBridge instance

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ratingStats, setRatingStats] = useState({
    average: 0,
    total: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });

  // ---- Helper for stats ----
  const calculateRatingStats = (reviewsData) => {
    const total = reviewsData.length;
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;

    reviewsData.forEach((r) => {
      breakdown[r.rating] = (breakdown[r.rating] || 0) + 1;
      sum += r.rating;
    });

    return {
      average: total ? (sum / total).toFixed(1) : 0,
      total,
      breakdown,
    };
  };

  // ---- Fetch merchant reviews ----
  useEffect(() => {
    if (!shopDomain) return;

    setLoading(true);
    axios
      .get(
        `${import.meta.env.VITE_BACKEND_URL}/reviews?shop_domain=${shopDomain}`
      )
      .then((res) => {
        const data = res.data.map((review) => ({
          ...review,
          date: review.created_at,
        }));
        setReviews(data);
        setRatingStats(calculateRatingStats(data));
        setError(null);
      })
      .catch((err) => {
        console.error("Error fetching reviews:", err);

        // fallback mock reviews
        const mockReviews = [
          {
            id: 1,
            name: "John Doe",
            review: "Great product!",
            rating: 5,
            date: new Date().toISOString(),
          },
          {
            id: 2,
            name: "Sarah Khan",
            review: "Decent quality.",
            rating: 3,
            date: new Date().toISOString(),
          },
          {
            id: 3,
            name: "Ali Ansari",
            review: "Quick support.",
            rating: 4,
            date: new Date().toISOString(),
          },
        ];
        setReviews(mockReviews);
        setRatingStats(calculateRatingStats(mockReviews));
        setError(null);
      })
      .finally(() => setLoading(false));
  }, [shopDomain]);

  // ---- Shopify App Bridge redirect example ----
  const redirectToOnboarding = () => {
    if (!app) return;
    const redirect = Redirect.create(app);
    redirect.dispatch(Redirect.Action.APP, "/onboarding/welcome");
  };

  // ---- Loading / Error states ----
  if (loading) return <p className="text-center">Loading reviews...</p>;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold">Merchant Review Dashboard</h1>

      <button
        onClick={redirectToOnboarding}
        className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
      >
        Go to Onboarding
      </button>

      {/* Ratings + Breakdown + Word Cloud */}
      <div className="flex flex-col lg:flex-row items-start justify-between gap-8 bg-white p-6 rounded-lg shadow">
        {/* Average rating */}
        <div className="flex flex-col items-center min-w-[120px]">
          <span className="text-4xl font-bold">{ratingStats.average}</span>
          <div className="text-[#0090FF] text-lg">
            {"★".repeat(Math.round(ratingStats.average))}
            {"☆".repeat(5 - Math.round(ratingStats.average))}
          </div>
          <p className="text-gray-500 text-xs mt-1">
            {ratingStats.total} reviews
          </p>
        </div>

        {/* Breakdown */}
        <div className="flex-1 space-y-1">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = ratingStats.breakdown[star] || 0;
            const percent = ratingStats.total
              ? (count / ratingStats.total) * 100
              : 0;
            return (
              <div key={star} className="flex items-center gap-2">
                <span className="w-8 text-sm">{star}.0</span>
                <div className="flex-1 h-3 bg-gray-200 rounded-full">
                  <div
                    style={{ width: `${percent}%` }}
                    className="h-3 bg-[#0090FF] rounded-full"
                  ></div>
                </div>
                <span className="text-xs text-gray-500">{count}</span>
              </div>
            );
          })}
        </div>

        {/* Word Cloud */}
        <div className="w-64 h-40 flex-shrink-0">
          <WordCloudComponent reviews={reviews} />
        </div>
      </div>

      {/* Review List */}
      <div className="bg-white p-6 rounded-lg shadow space-y-6">
        <h3 className="text-lg font-semibold">All Reviews</h3>
        {reviews.map(({ id, name, review, rating, date }) => (
          <div key={id} className="flex gap-4 border-b pb-4">
            <div className="flex-shrink-0 w-10 h-10 bg-[#0090FF] rounded-full flex items-center justify-center text-white font-semibold">
              {name?.charAt(0).toUpperCase() || "?"}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold">{name || "Anonymous"}</h4>
                <span className="text-xs text-gray-400">
                  {date ? new Date(date).toLocaleDateString() : ""}
                </span>
              </div>
              <div className="text-yellow-400 text-sm">
                {"★".repeat(rating || 0)}
                {"☆".repeat(5 - (rating || 0))}
              </div>
              <p className="mt-1 text-gray-700">{review}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MerchantReviewsPage;
