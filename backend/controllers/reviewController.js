import { insertReview, getReviews } from "../models/reviewModel.js";

export const createReview = (req, res) => {
  const { productId, name, review,rating } = req.body;
  insertReview(productId, name, review,rating, (err) => {
    if (err) return res.status(500).json({ error: err });
    res.status(201).json({ message: "Review added successfully" });
  });
};

export const fetchReviews = (req, res) => {
  const { productId } = req.params;
  getReviews(productId, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
};
