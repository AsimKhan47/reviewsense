import { useState } from "react";
import { Toast } from "@shopify/app-bridge/actions";
import { useAppBridge } from "../AppBridgeProvider";
import useAuthenticatedFetch from "../hooks/useAuthenticatedFetch";

export default function ReviewForm({ productId, shopDomain, onReviewAdded }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const app = useAppBridge();
  const authedFetch = useAuthenticatedFetch();

  const showToast = (message, isError = false) => {
    if (!app) return;
    const toast = Toast.create(app, { message, isError, duration: 4000 });
    toast.dispatch(Toast.Action.SHOW);
  };

  const API_BASE =
    import.meta.env.MODE === "development"
      ? "http://localhost:5000/reviewsense"
      : "https://visiochart.com/reviewsense";

  const submitReview = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) return setError("Please enter your name");
    if (!email.trim()) return setError("Please enter your email");
    if (!email.includes("@")) return setError("Please enter a valid email address");
    if (!review.trim()) return setError("Please write a review");
    if (rating === 0) return setError("Please select a rating");

    try {
      setLoading(true);

      const res = await authedFetch(`${API_BASE}/reviews`, {
        method: "POST",
        body: JSON.stringify({
          shop_domain: shopDomain,
          product_id: productId,
          name: name.trim(),
          email: email.trim(),
          review: review.trim(),
          rating,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed (${res.status})`);
      }

      const payload = await res.json();

      const newReview = {
        id: payload.reviewId || payload.id || Date.now(),
        shop_domain: shopDomain,
        product_id: productId,
        name: name.trim(),
        email: email.trim(),
        review: review.trim(),
        rating,
        created_at: new Date().toISOString(),
      };

      // Reset
      setName("");
      setEmail("");
      setReview("");
      setRating(0);

      onReviewAdded?.(newReview);
      showToast("Review submitted successfully!");
    } catch (err) {
      console.error("Error submitting review:", err);
      const message = err.message || "Failed to submit review. Please try again.";
      setError(message);
      showToast(message, true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submitReview}
      className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-5"
    >
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Name</label>
        <input
          type="text"
          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
      </div>

      {/* Review */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Review</label>
        <textarea
          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          disabled={loading}
        />
      </div>

      {/* Rating */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Rating</label>
        <select
          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          disabled={loading}
        >
          <option value={0}>Select a rating</option>
          {[1, 2, 3, 4, 5].map((r) => (
            <option key={r} value={r}>
              {"⭐".repeat(r)}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
