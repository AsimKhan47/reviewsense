import db from "../config/db.js";

export const insertReview = (productId, name, review, callback) => {
  db.query("INSERT INTO reviews (product_id, name, review) VALUES (?, ?, ?)", 
    [productId, name, review], callback);
};

export const getReviews = (productId, callback) => {
  db.query("SELECT * FROM reviews WHERE product_id = ?", [productId], callback);
};
