const express = require("express");
const router = express.Router();
const { handleNotification } = require("../controllers/notificationController");

router.post("/notifications", handleNotification);

// New GET route for testing
router.get("/test", (req, res) => {
  console.log("GET /ncba/test endpoint hit");
  res.status(200).json({
    status: "success",
    message: "NCBA Notification Server is running",
    timestamp: new Date().toISOString(),
  });
});

// for test uat
// router.post('/test-notifications', handleNotification);

module.exports = router;

// if the 0auth is needed
// Add to handleNotification before sending the request to NCBA
// const { getOAuthToken } = require('../utils/oauthUtils');

// // Inside handleNotification, before processing the request
// const token = await getOAuthToken();
// req.headers['Authorization'] = `Bearer ${token}`;
