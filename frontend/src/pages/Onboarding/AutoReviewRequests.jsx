import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AutoReviewRequests() {
  const navigate = useNavigate();
  const [domesticDays, setDomesticDays] = useState(14);
  const [internationalDays, setInternationalDays] = useState(14);

  const handleFinish = () => {
    // Redirect to your app main page
    navigate("/all-done"); // Change "/" to your desired route
  };

  return (
    <div className="max-w-2xl mx-auto p-6 font-sans">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Automatic review requests</h1>
        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
          On
        </span>
      </div>

      {/* Description */}
      <p className="mt-2 text-gray-600 text-sm">
        Last step! We'll start sending review request emails for your new orders
        automatically. Please confirm the timing below. You can update timing,
        conditions and manage your review requests status in settings later.
      </p>

      {/* Domestic Orders */}
      <div className="mt-6">
        <label className="block font-medium text-gray-700 text-sm mb-1">
          Domestic orders. After the order is fulfilled, send the review request after
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            value={domesticDays}
            onChange={(e) => setDomesticDays(e.target.value)}
            className="w-20 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring focus:ring-green-200"
          />
          <span className="text-gray-700 text-sm">days</span>
        </div>
      </div>

      {/* International Orders */}
      <div className="mt-6">
        <label className="block font-medium text-gray-700 text-sm mb-1">
          International orders. After the order is fulfilled, send the review request after
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            value={internationalDays}
            onChange={(e) => setInternationalDays(e.target.value)}
            className="w-20 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring focus:ring-green-200"
          />
          <span className="text-gray-700 text-sm">days</span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-between mt-8">
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 text-sm"
        >
          Back
        </button>
        <button
          onClick={handleFinish}
          className="px-5 py-2 bg-black text-white rounded hover:bg-gray-800 text-sm"
        >
          Finish
        </button>
      </div>
    </div>
  );
}
