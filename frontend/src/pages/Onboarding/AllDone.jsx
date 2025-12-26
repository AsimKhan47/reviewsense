import React, { useState, useEffect } from 'react';
import { LucideCheckCircle } from 'lucide-react';
import { CSSTransition } from 'react-transition-group';
import { useNavigate } from 'react-router-dom';

// This is the main component for the "All done!" page.
// It displays a confirmation message and provides next steps for the user.
const ALLDone = () => {
  const [showContent, setShowContent] = useState(false);
  const navigate = useNavigate();

  // Simulate a loading state and then show the content with a fade-in effect.
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // Handler for the "Import Reviews" button.
  const handleImportReviews = () => {
    console.log("Import Reviews clicked!");
    // In a real app, this would trigger a function to navigate to the import page.
  };

  // Handler for the "Explore ReviewSense" button.
  const handleExplore = () => {
    navigate("/merchant-reviews"); // 👈 change this route as needed
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4 font-['Inter']">
      <CSSTransition
        in={showContent}
        timeout={500}
        classNames="fade"
        unmountOnExit
      >
        <div className="bg-white shadow-xl rounded-2xl p-8 max-w-lg w-full text-center border border-gray-200">
          {/* Success icon */}
          <div className="flex justify-center mb-6">
            <LucideCheckCircle className="h-16 w-16 text-green-500 animate-bounce" />
          </div>
          
          {/* Main heading */}
          <h1 className="text-3xl font-bold text-gray-800 mb-2">All done!</h1>
          
          {/* Descriptive text */}
          <p className="text-gray-600 mb-6 leading-relaxed">
            All done! You're now ready to collect reviews and display them in your store.
          </p>

          {/* Action buttons container */}
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
            {/* <button
              onClick={handleImportReviews}
              className="px-6 py-3 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100 transition duration-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
            >
              Import Reviews
            </button> */}
            <button
              onClick={handleExplore}
              className="px-6 py-3 bg-gray-800 rounded-full text-white hover:bg-gray-700 transition duration-300 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Explore ReviewSense
            </button>
          </div>

          {/* Conditional error message */}
          <div className="text-sm text-red-500 leading-tight">
            We were unable to save your branding settings.
            <br />
            You can configure them <a href="/shopify.com" className="underline font-medium hover:text-red-600">here</a>.
          </div>
        </div>
      </CSSTransition>
      
      {/* CSS for transition */}
      <style>
        {`
          .fade-enter {
            opacity: 0;
            transform: scale(0.9);
          }
          .fade-enter-active {
            opacity: 1;
            transform: scale(1);
            transition: opacity 500ms, transform 500ms;
          }
        `}
      </style>
    </div>
  );
};

export default ALLDone;
