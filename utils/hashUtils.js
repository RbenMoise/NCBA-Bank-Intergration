const crypto = require("crypto");

const generateHash = (params, secretKey) => {
  const {
    transType,
    transID,
    transTime,
    transAmount,
    accountNr,
    narrative = "",
    phoneNr = "",
    customerName = "",
    status,
  } = params;

  // Concatenate parameters in the specified order
  const concatenatedString = `${secretKey}${transType}${transID}${transTime}${transAmount}${accountNr}${narrative}${phoneNr}${customerName}${status}`;

  // Generate SHA256 hash
  const sha256Hash = crypto
    .createHash("sha256")
    .update(concatenatedString, "utf-8")
    .digest("hex");

  // Convert to Base64
  return Buffer.from(sha256Hash).toString("base64");
};

module.exports = { generateHash };
