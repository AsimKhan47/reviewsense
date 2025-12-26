// Example usage in a parent component, e.g., src/pages/ProductPage.js

import React from 'react';
import ReviewList from '../components/ReviewList'; // Make sure the path is correct

// This could be your main page for displaying a single product
export default function ProductPage() {
  
  // You would get the product ID from the URL or props
  const productId = "linen-shirt-123"; 

  return (
    <div className="container mx-auto p-4">
    
      {/* You would display all your other product information here,
        like the product image, title, description, and price.
      */}
      <div className="product-details">
        
        <h1 className="text-4xl font-bold">Linen Shirt</h1>
        <p className="text-lg text-gray-600 mt-2">A high-quality, breathable shirt perfect for summer.</p>
        <p className="text-2xl font-bold mt-4">$49.99</p>
      </div>

      <hr className="my-8" />

      {/* Then, you simply render your ReviewList component,
        passing it the necessary productId. 
        It will handle everything else internally.
      */}
      <ReviewList productId={productId} />

    </div>
  );
}