const Listing = require("../models/listing");

// MapTiler
const maptilerClient = require("@maptiler/client");
maptilerClient.config.apiKey = process.env.MAPTILER_TOKEN;

module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};
    
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    const listing = await Listing.findById(req.params.id)
      .populate({
        path: "reviews",
        populate: {
          path: "author",
        },
      })
      .populate("owner");

    if (!listing) {
      req.flash("error", "Listing you request for does not exist!");
      return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
  };

module.exports.createListing = async (req, res) => {
  const geoData = await maptilerClient.geocoding.forward(
    req.body.listing.location,
    { limit: 1 }
  );

  if (!geoData.features.length) {
    req.flash("error", "Invalid location");
    return res.redirect("/listings/new");
  }

  const listing = new Listing(req.body.listing);

  listing.geometry = geoData.features[0].geometry;

  listing.image = {
    url: req.file.path,
    filename: req.file.filename
  };

  listing.owner = req.user._id;

  await listing.save();

  req.flash("success", "New listing created!");
  res.redirect(`/listings/${listing._id}`);
};

    module.exports.renderEditForm = async (req, res) => {
            const { id } = req.params;   // ✅ FIX
            const listing = await Listing.findById(id);
    
            if (!listing) {
                req.flash("error", "Listing you requested does not exist!");
                return res.redirect("/listings");
            }
             
            let originalImage = listing.image.url;
             originalImageUrl =originalImage.replace("/upload","/upload/h_300,w_250");
            res.render("listings/edit.ejs", { listing, originalImageUrl });
        };

      module.exports.updateListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findByIdAndUpdate(
    id,
    { ...req.body.listing },
    { new: true }
  );

  // 🔁 update image if new uploaded
  if (req.file) {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename
    };
  }

  // 🔁 update map if location changed
  if (req.body.listing.location) {
    const geoData = await maptilerClient.geocoding.forward(
      req.body.listing.location,
      { limit: 1 }
    );
    listing.geometry = geoData.features[0].geometry;
  }

  await listing.save();

  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${listing._id}`);
};


    module.exports.destroyListing = async (req, res) => {
        await Listing.findByIdAndDelete(req.params.id);
         req.flash("success", "Listing Deleted!");
        res.redirect("/listings");
    };