import { useEffect, useState, useMemo } from "react";
import WordCloudComponent from "../components/WordCloudComponent";
import { Toast } from "@shopify/app-bridge/actions";
import { useAppBridge } from "../AppBridgeProvider";
import useAuthenticatedFetch from "../hooks/useAuthenticatedFetch";

export default function ReviewList({ productId, newReview, shopDomain }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAll, setShowAll] = useState(false);

  const app = useAppBridge();
  const authedFetch = useAuthenticatedFetch();

  const showToast = (message, isError = false) => {
    if (!app) return;
    const toast = Toast.create(app, { message, isError, duration: 4000 });
    toast.dispatch(Toast.Action.SHOW);
  };

  const MOCK_REVIEWS = [
    { id: 1, name: "Alice", review: "Amazing product, really loved it!", rating: 5, created_at: new Date() },
    { id: 2, name: "Bob", review: "Pretty good, but could be better.", rating: 4, created_at: new Date() },
    { id: 3, name: "Charlie", review: "Not satisfied, had some issues.", rating: 2, created_at: new Date() },
  ];

  const API_BASE =
    import.meta.env.MODE === "development"
      ? "http://localhost:5000/reviewsense"
      : "https://visiochart.com/reviewsense";

  const ratingStats = useMemo(() => {
    const total = reviews.length;
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    reviews.forEach((r) => {
      if (r.rating >= 1 && r.rating <= 5) {
        breakdown[r.rating] = (breakdown[r.rating] || 0) + 1;
        sum += r.rating;
      }
    });
    return { average: total ? (sum / total).toFixed(1) : 0, total, breakdown };
  }, [reviews]);

  useEffect(() => {
    if (!productId) return;
    setLoading(true);

    if (!shopDomain) {
      setReviews(MOCK_REVIEWS);
      setError(null);
      setLoading(false);
      return;
    }

    const url = `${API_BASE}/reviews?shop_domain=${encodeURIComponent(shopDomain)}`;

    authedFetch(url)
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `Request failed (${res.status})`);
        }
        return res.json();
      })
      .then((data) => {
        const mapped = (Array.isArray(data) ? data : []).map((r) => ({
          ...r,
          review: r.review_text || r.review || "",
          date: r.created_at,
          name: r.reviewer_name || r.name || "Anonymous",
        }));
        if (mapped.length === 0) showToast("No reviews found, showing mock reviews.", true);
        setReviews(mapped.length ? mapped : MOCK_REVIEWS);
        setError(null);
      })
      .catch((err) => {
        console.error("Error fetching reviews:", err);
        setError("Failed to load reviews from server. Showing mock reviews.");
        showToast("Failed to fetch reviews. Showing mock data.", true);
        setReviews(MOCK_REVIEWS);
      })
      .finally(() => setLoading(false));
  }, [productId, shopDomain]);

  useEffect(() => {
    if (newReview && (!shopDomain || newReview.shop_domain === shopDomain)) {
      setReviews((prev) => [
        {
          ...newReview,
          review: newReview.review_text || newReview.review || "",
          date: newReview.created_at || new Date(),
          name: newReview.reviewer_name || newReview.name || "Anonymous",
        },
        ...prev,
      ]);
      showToast("New review added successfully!");
    }
  }, [newReview, shopDomain]);

  if (loading) return <p className="text-center">Loading reviews...</p>;

  const reviewsToShow = showAll ? reviews : reviews.slice(0, 2);

  return (
    <div className="bg-white p-4 max-w-7xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Reviews</h1>
      {error && <p className="text-red-500 text-sm">{error}</p>}

      {ratingStats.total > 0 && (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Ratings Breakdown */}
          <div className="flex-1 flex flex-col lg:flex-row gap-8 bg-gray-50 p-4 rounded-xl">
            <div className="flex flex-col items-center min-w-[100px]">
              <span className="text-4xl font-bold">{ratingStats.average}</span>
              <div className="text-[#0090FF] text-lg">
                {"★".repeat(Math.floor(ratingStats.average))}
                {"☆".repeat(5 - Math.floor(ratingStats.average))}
              </div>
              <p className="text-gray-500 text-xs mt-1">
                {ratingStats.total} reviews
              </p>
            </div>
            <div className="flex-1 space-y-1 flex flex-col justify-center">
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
                      />
                    </div>
                    <span className="text-xs text-gray-500">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Word Cloud */}
          <div className="flex-1 bg-gray-50 p-4 rounded-xl overflow-auto">
            <div style={{ width: "100%", height: "200px" }}>
              <WordCloudComponent reviews={reviews} />
            </div>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {reviewsToShow.map(({ id, name, review, rating, date }, index) => (
          <div
            key={id || `${name}-${index}`}
            className="flex gap-4 border-b pb-4"
          >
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

      {reviews.length > 2 && (
        <div className="text-left">
          <button
            onClick={() => setShowAll(!showAll)}
            className="px-4 py-2 border text-[#0090FF] border-[#0090FF] rounded hover:bg-blue-50 transition"
          >
            {showAll ? "Show Less" : "View More Reviews"}
          </button>
        </div>
      )}
    </div>
  );
}
