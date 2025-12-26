import React from "react";
import logo from "../../assets/logo-02.jpg"; // Adjust the path as necessary

export default function Welcome() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white shadow-lg rounded-xl p-8 max-w-3xl w-full flex items-center gap-8">
        
        {/* Left side - Image */}
        <div className="flex-shrink-0">
          <img
            src={logo}// Replace with your image URL
            alt="Logo"
            className="w-40 h-40 object-contain"
          />
        </div>

        {/* Right side - Text & Button */}
        <div className="flex flex-col justify-center flex-1">
          <h1 className="text-2xl font-bold mb-2">
            Welcome to ReviewSense
          </h1>
          <p className="text-gray-600 mb-6">
            Let’s get your app ready! Follow these quick steps to start using it on your store.
          </p>
          <button
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg"
            onClick={() => (window.location.href = "/reviewsenseapp/enable-embed")}
          >
            Start Setup
          </button>
        </div>
      </div>
    </div>
  );
}
