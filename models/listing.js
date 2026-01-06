const mongoose = require("mongoose");
const { listingSchema } = require("../schema");
const review = require("./review");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const ListingSchema = new Schema({
  title: {
    type: String,
    required: true
  },

  description: String,

  image: {
    filename: String,
    url: String
  },

  price: Number,
  location: String,
  country: String,

  // 🌍 MAP DATA
  geometry: {
    type: {
      type: String,
      enum: ["Point"],
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
  },
    reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],

  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
});

/* ✅ FIXED middleware */
ListingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews }});
  }
});

module.exports = mongoose.model("Listing", ListingSchema);
