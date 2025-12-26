import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ReviewForm from "./components/ReviewForm";
import ReviewList from "./components/ReviewList";
import Welcome from "./pages/Onboarding/Welcome";
import EnableEmbed from "./pages/Onboarding/EnableEmbed";
import AutoReviewRequests from "./pages/Onboarding/AutoReviewRequests";
import InstallStarBadge from "./pages/Onboarding/InstallStarBadge";
import BrandingSetup from "./pages/Onboarding/BrandingSetup";
import ALLDone from "./pages/Onboarding/AllDone";
import MerchantReviewsPage from "./pages/MerchantReviewsPage";
import AuthRedirect from "./pages/AuthRedirect";
import EmbeddedAppRedirect from "./pages/EmbeddedAppRedirect";
import AppBridgeProvider from "./AppBridgeProvider";

export default function App() {
  const [shopDomain, setShopDomain] = useState(""); // Initialize as empty string
  const [productId, setProductId] = useState(""); // Initialize as empty string

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shop = params.get("shop");
    const pid = params.get("product_id");

    if (shop) setShopDomain(shop);
    if (pid) setProductId(pid);
  }, []); // Run only once on component mount

  const handleReviewAdded = (review) => {
    // Logic for handling a new review
  };

  return (
    <Router basename="/reviewsenseapp">
      {/*
        Wrap the entire application in the AppBridgeProvider.
        This ensures App Bridge is available to all components.
      */}
      <AppBridgeProvider>
        <Routes>
          {/*
            The main embedded app entry point.
            It's a "catch-all" that handles App Bridge authentication and redirection.
          */}
          <Route path="/" element={<EmbeddedAppRedirect />} />
          
          {/*
            The main application page. App Bridge will redirect here after
            successful authentication. This is where your app's UI lives.
          */}
          <Route
            path="/home"
            element={
              <div className="border rounded-lg shadow-sm bg-white mx-auto mt-6 max-w-full sm:max-w-2xl md:max-w-3xl lg:max-w-4xl px-2 sm:px-6 md:px-1 py-1">
                <ReviewForm
                  shopDomain={shopDomain}
                  productId={productId}
                  onReviewAdded={handleReviewAdded}
                />
                <hr className="my-6 border-gray-200" />
                <ReviewList
                  shopDomain={shopDomain}
                  productId={productId}
                  newReview={null} // You can pass newReview from state if needed
                />
              </div>
            }
          />

          {/* Other routes can be nested here */}
          <Route path="/auth" element={<AuthRedirect />} />
          <Route path="onboarding/welcome" element={<Welcome />} />
          <Route path="enable-embed" element={<EnableEmbed />} />
          <Route path="install-star-badge" element={<InstallStarBadge />} />
          <Route path="branding-setup" element={<BrandingSetup />} />
          <Route path="auto-review-requests" element={<AutoReviewRequests />} />
          <Route path="all-done" element={<ALLDone />} />
          <Route
            path="merchant-reviews"
            element={<MerchantReviewsPage shopDomain={shopDomain} productId={productId} />}
          />

        </Routes>
      </AppBridgeProvider>
    </Router>
  );
}