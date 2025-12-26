import React from "react";
import { useNavigate } from "react-router-dom";
import frame from "../../assets/frame 5.png"; // Adjust the path as necessary

export default function InstallStarBadge() {
  const navigate = useNavigate(); // for navigation

  const handleContinue = () => {
    navigate("/branding-setup"); // Change this to the route you want
  };

  const handleBack = () => {
    navigate("/enable-embed"); // Go back to the previous page
  };

  return (
    <div className="max-w-6xl mx-auto p-6 font-sans">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
        {/* Left Side - Image */}
        <div className="md:w-1/2 flex justify-center">
          <img
            src={frame}
            alt="Star Ratings Badge Installation Preview"
            className="max-w-full rounded-lg shadow"
          />
        </div>

        {/* Right Side - Text */}
        <div className="md:w-1/2">
          {/* Title */}
          <h1 className="text-2xl font-bold">Install the Star Ratings Badge</h1>

          {/* Description */}
          <p className="mt-2 text-gray-600">
            That’s great! Now let's add the Star Ratings Badge to display your
            product ratings under the product title.
          </p>

          {/* Instructions */}
          <ol className="list-decimal list-inside mt-4 space-y-1 text-gray-800">
            <li>Click on the button below to open a new window.</li>
            <li>Check if the "Star Ratings" block is present.</li>
            <li>
              Click <strong>Save</strong>, return here and click Continue.
            </li>
          </ol>

          {/* Open Theme Editor Button */}
          <div className="mt-6">
            <button
              onClick={() =>
                window.open(
                  "https://yourstore.myshopify.com/admin/themes/current/editor?context=apps",
                  "_blank"
                )
              }
              className="bg-green-700 hover:bg-green-800 text-white px-5 py-2 rounded shadow"
            >
              Open Theme Editor
            </button>
          </div>

          {/* Buttons */}
          <div className="mt-6 flex justify-between">
            <button
              onClick={handleBack}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-5 py-2 rounded"
            >
              Back
            </button>
            <button
              onClick={handleContinue}
              className="bg-black hover:bg-gray-800 text-white px-5 py-2 rounded"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
