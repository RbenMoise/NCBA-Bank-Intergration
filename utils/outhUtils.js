const axios = require("axios");

const getOAuthToken = async () => {
  try {
    const response = await axios.post(
      process.env.NCBA_OAUTH_URL,
      new URLSearchParams({
        grant_type: "client_credentials",
        client_id: process.env.NCBA_CLIENT_ID,
        client_secret: process.env.NCBA_CLIENT_SECRET,
        scope: "notification",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    return response.data.access_token;
  } catch (error) {
    console.error("Error fetching OAuth token:", error);
    throw error;
  }
};

module.exports = { getOAuthToken };
