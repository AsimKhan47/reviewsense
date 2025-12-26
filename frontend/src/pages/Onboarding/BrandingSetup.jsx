import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import brand from "../../assets/brand.png";

export default function BrandingSetup() {
  const [starColor, setStarColor] = useState("#108474");
  const [logoUrl, setLogoUrl] = useState("");
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/install-star-badge"); // Previous step
  };

  const handleContinue = () => {
    navigate("/auto-review-requests"); // Next step
  };
  return (
    <div className="max-w-5xl mx-auto p-6 font-sans">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Left Image / Graphic */}
        <div className="flex justify-center">
          <img
            src={brand}            
            alt="Branding preview"
            className="max-w-full rounded"
          />
        </div>

        {/* Right Form */}
        <div>
          <h1 className="text-2xl font-bold">Set up your Branding</h1>
          <p className="mt-2 text-gray-600 text-sm">
            Let’s display and collect reviews using your brand colors. Choose
            the color of your review stars and add your logo. You can update
            this later in the app.
          </p>

          {/* Star Color Picker */}
          <div className="mt-6">
            <label className="block font-semibold text-gray-700 text-sm mb-1">
              Star Color
            </label>
            <input
              type="color"
              value={starColor}
              onChange={(e) => setStarColor(e.target.value)}
              className="w-16 h-10 p-0 border-none cursor-pointer"
            />
          </div>

          {/* Star Color Preview */}
          <div className="flex items-center gap-3 mt-4">
            <div
              className="w-12 h-12 rounded-full border border-gray-300"
              style={{ backgroundColor: starColor }}
            ></div>
            <div>
              <p className="font-semibold text-gray-800">Star color</p>
              <p className="text-gray-500 text-sm">{starColor}</p>
            </div>
          </div>

          {/* Store Logo URL Input */}
          <div className="mt-6">
            <label className="block font-semibold text-gray-700 text-sm mb-1">
              Store Logo URL (Optional)
            </label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://example.com/logo.png"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-green-300 text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Go to your website, click on your logo, and select 'Copy Image
              Address'. We recommend a 16:9 format but 1:1 is also fine.
            </p>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <button
              onClick={handleBack}
              className="px-5 py-2 border border-gray-300 rounded text-gray-600 hover:bg-gray-100 text-sm"
            >
               Back
            </button>
            <button
              onClick={handleContinue}
              className="bg-black hover:bg-gray-800 text-white px-5 py-2 rounded text-sm"
            >
              Continue 
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
