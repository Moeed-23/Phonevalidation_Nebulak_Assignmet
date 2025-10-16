import fs from "fs";
import csv from "csv-parser";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import UsageLog from "../models/Usagelog.js";
import User from "../models/User.js";
import { Readable } from "stream";

export const validateNumber = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ message: "phone required" });

    const parsed = parsePhoneNumberFromString(String(phone));
    if (!parsed) {
      await UsageLog.create({
        user: req.user._id,
        apiKey: req.apiKeyRef?.key || req.headers["api-key"],
        phoneNumber: phone,
        valid: false,
        carrier: "unknown",
        country: null,
        lineType: "unknown",
        status: "ERR",
        endpoint: "/api/validate",
      });

      return res.status(400).json({ valid: false, error: "Invalid phone format" });
    }

    const isValid = parsed.isValid();
    const e164 = parsed.number;
    const country = parsed.country || null;
    const carrier = guessCarrierFromNumber(e164);
    const lineType = guessLineType(e164);

    const response = { valid: isValid, e164, country, carrier, lineType };

    await Promise.all([
      UsageLog.create({
        user: req.user._id,
        apiKey: req.apiKeyRef?.key || req.headers["api-key"],
        phoneNumber: phone,
        valid: isValid,
        carrier,
        country,
        lineType,
        status: isValid ? "OK" : "ERR",
        endpoint: "/api/validate",
        responseData: response,
      }),
      User.findByIdAndUpdate(req.user._id, { $inc: { usageCount: 1 } }),
    ]);

    return res.json(response);
  } catch (err) {
    console.error("validateNumber error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const carrierLookup = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ message: "phone required" });

    const parsed = parsePhoneNumberFromString(String(phone));
    if (!parsed) return res.status(400).json({ message: "Invalid phone format" });

    const e164 = parsed.number;
    const country = parsed.country || null;
    const carrier = guessCarrierFromNumber(e164);
    const lineType = guessLineType(e164);
    const response = { e164, country, carrier, lineType };

    await UsageLog.create({
      user: req.user._id,
      apiKey: req.apiKeyRef?.key || req.headers["api-key"],
      phoneNumber: phone,
      valid: true,
      carrier,
      country,
      lineType,
      endpoint: "/api/carrier",
      responseData: response,
      status: "OK",
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { usageCount: 1 } });

    return res.json(response);
  } catch (err) {
    console.error("carrierLookup error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const bulkValidateNumbers = async (req, res) => {
  try {

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const results = [];
    const bufferString = req.file.buffer.toString("utf-8");

    const readable = Readable.from(req.file.buffer);
    
    readable
      .pipe(csv())
      .on("data", (row) => {
        const phone =
          row.phone ||
          row.number ||
          row.Phone ||
          row.PhoneNumber ||
          row.mobile ||
          row.Mobile;

        if (!phone) return;

        const trimmed = phone.trim();
        const parsed = parsePhoneNumberFromString(trimmed);

        if (parsed) {
          const carrier = guessCarrierFromNumber(parsed.number);
          const lineType = guessLineType(parsed.number);
          results.push({
            input: trimmed,
            valid: parsed.isValid(),
            e164: parsed.number,
            country: parsed.country,
            carrier,
            lineType,
          });
        } else {
          results.push({
            input: trimmed,
            valid: false,
            e164: null,
            country: null,
            carrier: "unknown",
            lineType: "unknown",
          });
        }
      })
      .on("end", () => {
        res.json({
          success: true,
          total: results.length,
          data: results,
        });
      })
      .on("error", (err) => {
        console.error("❌ CSV Parse Error:", err);
        res.status(500).json({ message: "Error reading CSV file" });
      });
  } catch (error) {
    console.error("🔥 Bulk Validation Error:", error);
    res.status(500).json({ message: "Server error during bulk validation" });
  }
};

function guessCarrierFromNumber(e164) {
  if (!e164) return "unknown";

  const num = e164.replace(/\s|-/g, ""); 

  // Jazz/Warid
  if (
    num.startsWith("+92300") || num.startsWith("+92301") || num.startsWith("+92302") ||
    num.startsWith("+92303") || num.startsWith("+92304") || num.startsWith("+92305") ||
    num.startsWith("+92306") || num.startsWith("+92307") || num.startsWith("+92308") ||
    num.startsWith("+92309")
  ) return "Jazz / Warid";

  //Zong
  if (
    num.startsWith("+92310") || num.startsWith("+92311") || num.startsWith("+92312") ||
    num.startsWith("+92313") || num.startsWith("+92314") || num.startsWith("+92315") ||
    num.startsWith("+92316") || num.startsWith("+92317") || num.startsWith("+92318") ||
    num.startsWith("+92319")
  ) return "Zong";

  //Ufone
  if (
    num.startsWith("+92330") || num.startsWith("+92331") || num.startsWith("+92332") ||
    num.startsWith("+92333") || num.startsWith("+92334") || num.startsWith("+92335") ||
    num.startsWith("+92336") || num.startsWith("+92337") || num.startsWith("+92338") ||
    num.startsWith("+92339")
  ) return "Ufone";

  //Telenor
  if (
    num.startsWith("+92340") || num.startsWith("+92341") || num.startsWith("+92342") ||
    num.startsWith("+92343") || num.startsWith("+92344") || num.startsWith("+92345") ||
    num.startsWith("+92346") || num.startsWith("+92347") || num.startsWith("+92348") ||
    num.startsWith("+92349")
  ) return "Telenor";

  //SCOM
  if (num.startsWith("+92350") || num.startsWith("+92355"))
    return "SCO (Scom)";

  if (num.startsWith("+1")) return "US Carrier (unknown)";
  if (num.startsWith("+44")) return "UK Carrier (unknown)";
  if (num.startsWith("+92")) return "Pakistan (unknown operator)";

  return "unknown";
}

function guessLineType(e164) {
  if (!e164) return "Unknown";

  // 🇵🇰 Pakistan numbers
  if (/^\+923\d{9}$/.test(e164)) return "Mobile";                
  if (/^\+92(2|4|5|6|7|8|9)\d{8,9}$/.test(e164)) return "Landline"; 

  // 🌍 General patterns
  if (e164.startsWith("+1")) return "Mobile or VoIP";  // USA/Canada
  if (e164.startsWith("+44")) return "Mobile or Landline"; // UK

  return "Unknown";
}
