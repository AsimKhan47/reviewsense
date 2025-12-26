import React from "react";
import { useNavigate } from "react-router-dom";
import embed from "../../assets/enable-embed.png"; // Adjust the path as necessary

export default function EnableEmbed() {
  const navigate = useNavigate();

  const openThemeEditor = () => {
    const shop = new URLSearchParams(window.location.search).get("shop");
    if (shop) {
      window.open(
        `https://${shop}/admin/themes/current/editor?context=apps`,
        "_blank"
      );
    } else {
      alert("Shop parameter not found.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="bg-white shadow-lg rounded-xl max-w-4xl w-full grid md:grid-cols-2">
        
        {/* Left Image Section */}
        <div className="flex items-center justify-center bg-gray-100 rounded-l-xl p-6">
          <img
            src={embed}
            alt="Enable App Embed"
            className="w-full h-auto object-contain rounded-lg"
          />
        </div>

        {/* Right Text Section */}
        <div className="p-8 flex flex-col justify-center">
          <h1 className="text-2xl font-bold mb-4">Enable App Embed</h1>
          <p className="text-gray-600 mb-4">
            To display widgets on your storefront, you need to enable the app
            embed in your theme settings.
          </p>

          {/* New Instruction Text */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-gray-700">
            <p className="mb-2">
              App embed is required for reviews to show properly in your store.
            </p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Click on the button below to open a new window.</li>
              <li>Check if the <strong>"ReviewSense Reviews"</strong> block is enabled.</li>
              <li>Click Save, return here and click Continue.</li>
            </ol>
          </div>

          <div className="flex gap-4 mb-4 flex-wrap">
            <button
              onClick={openThemeEditor}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg"
            >
              Open Theme Editor
            </button>
            <button
              onClick={() => navigate("/install-star-badge")}
              className=" bg-black hover:bg-gray-800 text-white px-5 py-2 rounded"
            >
              Continue
            </button>
          </div>

          {/* Back Button */}
          <div>
            <button
              onClick={() => navigate("/onboarding/welcome")}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-5 py-2 rounded"
            >
              Back
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
