const xml2js = require("xml2js");
const Transaction = require("../models/Transaction");
const { generateHash } = require("../utils/hashUtils");

const parser = new xml2js.Parser();
const builder = new xml2js.Builder();

const handleNotification = async (req, res) => {
  console.log("Content-Type Header:", req.get("Content-Type"));
  console.log("Raw XML Body Length:", req.body ? req.body.length : "undefined");
  console.log(
    "Raw XML Body (first 200 chars):",
    req.body ? req.body.substring(0, 200) : "undefined"
  );

  console.log("Received NCBA notification request:");
  console.log("Raw XML Body:", req.body);

  try {
    // Parse incoming XML
    console.log("Parsing XML...");
    const parsedXml = await parser.parseStringPromise(req.body);
    console.log("Parsed XML:", JSON.stringify(parsedXml, null, 2));

    // const notification =
    //   parsedXml["soapenv:Envelope"]["soapenv:Body"][0]
    //     .NCBAPaymentNotificationRequest[0];

    const envelope = parsedXml["soapenv:Envelope"] || parsedXml.Envelope;
    if (!envelope) throw new Error("Envelope not found in XML");

    const body = envelope["soapenv:Body"] || envelope.Body;
    if (!body) throw new Error("Body not found in XML");

    const requestNode = body[0].NCBAPaymentNotificationRequest;
    if (!requestNode)
      throw new Error("NCBAPaymentNotificationRequest not found");

    const notification = requestNode[0];

    console.log("Extracted Notification Data:", notification);

    // Extract parameters
    const params = {
      user: notification.User[0],
      password: notification.Password[0],
      hashVal: notification.HashVal[0],
      transType: notification.TransType[0],
      transID: notification.TransID[0],
      transTime: notification.TransTime[0],
      transAmount: parseFloat(notification.TransAmount[0]),
      accountNr: notification.AccountNr[0],
      narrative: notification.Narrative ? notification.Narrative[0] : "",
      phoneNr: notification.PhoneNr ? notification.PhoneNr[0] : "",
      customerName: notification.CustomerName
        ? notification.CustomerName[0]
        : "",
      status: notification.Status[0],
      ftCrNarration: notification.FtCrNarration
        ? notification.FtCrNarration[0]
        : "",
    };
    console.log("Extracted Parameters:", params);

    // Validate user and password
    console.log("Validating credentials...");
    if (
      params.user !== process.env.NCBA_CLIENT_ID ||
      params.password !== process.env.NCBA_CLIENT_SECRET
    ) {
      console.log("Credential validation failed. User or password incorrect.");
      return sendResponse(res, "FAIL: Invalid credentials");
    }
    console.log("Credentials validated successfully.");

    // Verify HashVal
    console.log("Generating HashVal for verification...");
    const generatedHash = generateHash(params, process.env.NCBA_SECRET_KEY);
    console.log("Generated HashVal:", generatedHash);
    console.log("Received HashVal:", params.hashVal);
    if (generatedHash !== params.hashVal) {
      console.log("HashVal verification failed.");
      return sendResponse(res, "FAIL: Invalid HashVal");
    }
    console.log("HashVal verified successfully.");

    // Check for duplicate transaction
    console.log("Checking for duplicate transaction...");
    const existingTransaction = await Transaction.findOne({
      transID: params.transID,
    });
    if (existingTransaction) {
      console.log(`Duplicate transaction found: ${params.transID}`);
      return sendResponse(res, "OK: Duplicate Notification");
    }
    console.log("No duplicate transaction found.");

    // Save transaction to MongoDB
    console.log("Saving transaction to MongoDB...");
    const transaction = new Transaction(params);
    await transaction.save();
    console.log("Transaction saved successfully:", transaction);

    // Send success response
    console.log("Sending success response: OK");
    sendResponse(res, "OK");
  } catch (error) {
    console.error("Error processing notification:", error);
    sendResponse(res, "FAIL: Server error");
  }
};

// Helper function to send XML response
const sendResponse = (res, result) => {
  const responseObj = {
    "soapenv:Envelope": {
      $: { "xmlns:soapenv": "http://schemas.xmlsoap.org/soap/envelope/" },
      "soapenv:Header": {},
      "soapenv:Body": {
        NCBAPaymentNotificationResult: {
          Result: result,
        },
      },
    },
  };

  const xmlResponse = builder.buildObject(responseObj);
  console.log("Sending XML Response:", xmlResponse);
  res.set("Content-Type", "application/xml");
  res.send(xmlResponse);
};

module.exports = { handleNotification };
