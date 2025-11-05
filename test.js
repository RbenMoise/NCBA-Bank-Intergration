const axios = require("axios");
const crypto = require("crypto");
const dotenv = require("dotenv");

dotenv.config();

// Configuration (replace with your actual values)
// const ENDPOINT_URL = "https://offertory.karengatasda.org/ncba/notifications"; // Your backend endpoint
const ENDPOINT_URL = "http://localhost:5000/ncba/notifications"; // Your backend

const SECRET_KEY = process.env.NCBA_SECRET_KEY;
const CLIENT_ID = process.env.NCBA_CLIENT_ID;
const CLIENT_SECRET = process.env.NCBA_CLIENT_SECRET;

// Sample transaction data
const transactionData = {
  user: CLIENT_ID,
  password: CLIENT_SECRET,
  transType: "171", // MPESA Paybill Transfer
  transID: `FT${Date.now()}`, // Unique transaction ID
  transTime: "2506231936", // YYMMDDhhmm (e.g., June 23, 2025, 19:36)
  transAmount: 5000.0,
  accountNr: "1234567890",
  narrative: "Paybill 123456",
  phoneNr: "254711111111",
  customerName: "JOHN DOE",
  status: "SUCCESS",
  ftCrNarration: "ID-98765",
};

// Generate HashVal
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

  const concatenatedString = `${secretKey}${transType}${transID}${transTime}${transAmount}${accountNr}${narrative}${phoneNr}${customerName}${status}`;
  console.log("Concatenated String for Hash:", concatenatedString);

  const sha256Hash = crypto
    .createHash("sha256")
    .update(concatenatedString, "utf-8")
    .digest("hex");
  console.log("SHA256 Hash:", sha256Hash);

  return Buffer.from(sha256Hash).toString("base64");
};

// Construct XML body
const hashVal = generateHash(transactionData, SECRET_KEY);
console.log("Generated HashVal:", hashVal);

const xmlBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
  <soapenv:Header/>
  <soapenv:Body>
    <NCBAPaymentNotificationRequest>
      <User>${transactionData.user}</User>
      <Password>${transactionData.password}</Password>
      <HashVal>${hashVal}</HashVal>
      <TransType>${transactionData.transType}</TransType>
      <TransID>${transactionData.transID}</TransID>
      <TransTime>${transactionData.transTime}</TransTime>
      <TransAmount>${transactionData.transAmount}</TransAmount>
      <AccountNr>${transactionData.accountNr}</AccountNr>
      <Narrative>${transactionData.narrative}</Narrative>
      <PhoneNr>${transactionData.phoneNr}</PhoneNr>
      <CustomerName>${transactionData.customerName}</CustomerName>
      <Status>${transactionData.status}</Status>
      <FtCrNarration>${transactionData.ftCrNarration}</FtCrNarration>
    </NCBAPaymentNotificationRequest>
  </soapenv:Body>
</soapenv:Envelope>
`;

console.log("XML Body to Send:", xmlBody);

// Send test notification
axios
  .post(ENDPOINT_URL, xmlBody, {
    headers: {
      "Content-Type": "application/xml",
    },
  })
  .then((response) => {
    console.log("Response Status:", response.status);
    console.log("Response Data:", response.data);
  })
  .catch((error) => {
    console.error("Error sending test notification:", error.message);
    if (error.response) {
      console.log("Error Response Status:", error.response.status);
      console.log("Error Response Data:", error.response.data);
    }
  });
