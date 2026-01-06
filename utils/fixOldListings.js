const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "../.env")
});

const mongoose = require("mongoose");
const Listing = require("../models/listing");
const maptilerClient = require("@maptiler/client");

maptilerClient.config.apiKey = process.env.MAPTILER_TOKEN;

async function main() {
  await mongoose.connect(process.env.DB_URL);
  console.log("✅ DB connected");

  const listings = await Listing.find({
    $or: [
      { geometry: { $exists: false } },
      { geometry: null }
    ]
  });

  console.log("Listings to fix:", listings.length);

  for (let listing of listings) {
    console.log("Fixing:", listing.title, "|", listing.location);

    const geoData = await maptilerClient.geocoding.forward(
      `${listing.location}, ${listing.country}`,
      { limit: 1 }
    );

    if (!geoData.features.length) {
      console.log("❌ Location not found:", listing.location);
      continue;
    }

    listing.geometry = geoData.features[0].geometry;
    await listing.save();

    console.log("✅ Fixed:", listing.title);
  }

  mongoose.connection.close();
  console.log("🎉 Done fixing old listings");
}

main();
