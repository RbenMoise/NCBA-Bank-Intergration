const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  transID: { type: String, required: true, unique: true },
  transType: { type: String, required: true },
  transTime: { type: String, required: true },
  transAmount: { type: Number, required: true },
  accountNr: { type: String, required: true },
  narrative: { type: String },
  phoneNr: { type: String },
  customerName: { type: String },
  status: { type: String, required: true },
  ftCrNarration: { type: String },
  hashVal: { type: String, required: true },
  receivedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Transaction", transactionSchema);
