const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/users.js");

// SIGNUP (GET + POST)
router
  .route("/signup")
  .get(userController.randerSignupFrom)
  .post(wrapAsync(userController.signup));

// LOGIN (GET + POST)
router
  .route("/login")
  .get(userController.randerLoginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.login
  );

// LOGOUT
router.get("/logout", userController.logout);

module.exports = router;
