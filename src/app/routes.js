const express = require("express");

const { ADMIN, PROVIDER, SUPER_ADMIN } = require("~root/constants/userTypes");
const postLogin = require("./controllers/users/login");
const postUser = require("./controllers/users/register");
const putUserDetails = require("./controllers/users/putUserDetails");
const authentication = require("./middlewares/authentication");
const authorise = require("./middlewares/authorisation");
const getUserTypes = require("./controllers/users/userTypes");
const putPassword = require("./controllers/password-recovery/putPassword");
const postRecoveryRequest = require("./controllers/password-recovery/postRecoveryRequest");
const getStats = require("./controllers/admin/getStats");
const getUsers = require("./controllers/admin/getUsers");
const putUserRole = require("./controllers/admin/putUserRole");
const putUserStatus = require("./controllers/admin/putUserStatus");
const getAdminListings = require("./controllers/admin/getListings");
const putListingStatus = require("./controllers/admin/putListingStatus");
const getReports = require("./controllers/admin/getReports");
const putReportDismissal = require("./controllers/admin/putReportDismissal");
const getListings = require("./controllers/listings/getListings");
const getListing = require("./controllers/listings/getListing");
const postReport = require("./controllers/listings/postReport");
const getProvider = require("./controllers/providers/getProvider");
const getOwnListings = require("./controllers/provider/getOwnListings");
const postListing = require("./controllers/provider/postListing");
const putListing = require("./controllers/provider/putListing");
const putListingPause = require("./controllers/provider/putListingPause");
const getWorkingHours = require("./controllers/provider/getWorkingHours");
const putWorkingHours = require("./controllers/provider/putWorkingHours");
const putBio = require("./controllers/provider/putBio");
const healthcheck = require("./platform/healthcheck");

const router = express.Router();

// USER MANAGEMENT
router.post("/login", postLogin);

router.post(
  "/register",
  authentication,
  authorise({ roles: [ADMIN, SUPER_ADMIN] }),
  postUser
);

router.put("/edit/user", authentication, putUserDetails);

router.get("/user-types", getUserTypes);

router.post("/recovery-request", postRecoveryRequest);

router.put("/update-password/:shortcode", putPassword);

// PUBLIC SEARCH
router.get("/listings", getListings);

router.get("/listings/:listingId(\\d+)", getListing);

router.get("/providers/:providerId(\\d+)", getProvider);

router.post("/listings/:listingId(\\d+)/reports", authentication, postReport);

// PROVIDER
const providers = [authentication, authorise({ roles: [PROVIDER] })];

router.get("/provider/listings", providers, getOwnListings);

router.post("/provider/listings", providers, postListing);

router.put("/provider/listings/:listingId(\\d+)", providers, putListing);

router.put(
  "/provider/listings/:listingId(\\d+)/pause",
  providers,
  putListingPause
);

router.get("/provider/working-hours", providers, getWorkingHours);

router.put("/provider/working-hours", providers, putWorkingHours);

router.put("/provider/bio", providers, putBio);

// SITE ADMINISTRATION
const superAdminOnly = [authentication, authorise({ roles: [SUPER_ADMIN] })];

router.get("/admin/stats", superAdminOnly, getStats);

router.get("/admin/users", superAdminOnly, getUsers);

router.put("/admin/users/:userId(\\d+)/role", superAdminOnly, putUserRole);

router.put("/admin/users/:userId(\\d+)/status", superAdminOnly, putUserStatus);

// CONTENT MODERATION
const moderators = [authentication, authorise({ roles: [ADMIN, SUPER_ADMIN] })];

router.get("/admin/listings", moderators, getAdminListings);

router.put(
  "/admin/listings/:listingId(\\d+)/status",
  moderators,
  putListingStatus
);

router.get("/admin/reports", moderators, getReports);

router.put(
  "/admin/reports/:reportId(\\d+)/dismissal",
  moderators,
  putReportDismissal
);

router.get("/healthcheck", healthcheck);

module.exports = router;
