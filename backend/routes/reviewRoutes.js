import express from "express";
import { createReview, fetchReviews } from "../controllers/reviewController.js";

const router = express.Router();
router.post("/", createReview);
router.get("/:productId", fetchReviews);

export default router;
