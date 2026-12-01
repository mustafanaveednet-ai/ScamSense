const express = require("express");
const dotenv = require("dotenv");
const Groq = require("groq-sdk");
const fs = require("fs");

dotenv.config();

const app = express();
const PORT = 3000;

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

app.use(express.json());
app.use(express.static("public"));

/* =========================
   AI SCAM ANALYZER
========================= */

app.post("/api/analyze", async (req, res) => {

    try {

        const { message } = req.body;

        if (!message || !message.trim()) {

            return res.status(400).json({
                error: "Please provide a message."
            });

        }

        const prompt = `
You are ScamShield, an AI cybersecurity assistant.

Analyze this message for possible:
- scams
- phishing
- fraud
- impersonation
- social engineering
- suspicious behavior

MESSAGE:
"""${message}"""

Return ONLY valid JSON:

{
  "risk_score": 0,
  "risk_level": "LOW",
  "summary": "Short explanation",
  "red_flags": [
    "reason 1",
    "reason 2"
  ],
  "advice": "What the user should do"
}

Rules:

- risk_score must be between 0 and 100.
- LOW = 0-29
- MEDIUM = 30-59
- HIGH = 60-100
- Do not claim something is definitely a scam unless evidence is conclusive.
- Explain uncertainty when appropriate.
- Never request passwords, OTPs, PINs, banking information or other secrets.
`;

        const completion =
            await groq.chat.completions.create({

                model: "openai/gpt-oss-20b",

                messages: [
                    {
                        role: "system",
                        content:
                            "You are a careful cybersecurity analysis assistant."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],

                temperature: 0.2,

                response_format: {
                    type: "json_object"
                }

            });

        const result =
            JSON.parse(
                completion.choices[0].message.content
            );

        res.json(result);

    } catch (error) {

        console.error("AI Error:", error);

        res.status(500).json({
            error:
                "ScamShield AI could not analyze the message."
        });

    }

});


/* =========================
   REPORT DATABASE
========================= */

const REPORT_FILE = "reports.json";


function getReports() {

    try {

        if (!fs.existsSync(REPORT_FILE)) {

            fs.writeFileSync(
                REPORT_FILE,
                "[]"
            );

            return [];
        }

        const data =
            fs.readFileSync(
                REPORT_FILE,
                "utf8"
            );

        return JSON.parse(data);

    } catch (error) {

        console.error(
            "Could not read reports:",
            error
        );

        return [];

    }

}


/* =========================
   GET COMMUNITY REPORTS
========================= */

app.get("/api/reports", (req, res) => {

    try {

        const reports =
            getReports();

        res.json(reports);

    } catch (error) {

        console.error(
            "Reports Error:",
            error
        );

        res.status(500).json({
            error:
                "Could not load community reports."
        });

    }

});


/* =========================
   SUBMIT SCAM REPORT
========================= */

app.post("/api/reports", (req, res) => {

    try {

        const {
            type,
            platform,
            description,
            amount,
            city
        } = req.body;


        if (!description || !description.trim()) {

            return res.status(400).json({

                error:
                    "Please describe what happened."

            });

        }


        const reports =
            getReports();


        const newReport = {

            id: Date.now(),

            type:
                type || "Other",

            platform:
                platform || "Not specified",

            description:
                description.trim(),

            amount:
                amount || "Not provided",

            city:
                city || "Not provided",

            date:
                new Date().toISOString()

        };


        reports.push(newReport);


        fs.writeFileSync(

            REPORT_FILE,

            JSON.stringify(
                reports,
                null,
                2
            )

        );


        res.json({

            success: true,

            message:
                "Report submitted successfully."

        });

    } catch (error) {

        console.error(
            "Report Error:",
            error
        );

        res.status(500).json({

            error:
                "Could not save the report."

        });

    }

});


/* =========================
   REPORT STATISTICS
========================= */

app.get(
    "/api/reports/stats",
    (req, res) => {

        try {

            const reports =
                getReports();


            const total =
                reports.length;


            const highRiskTypes = [
                "Phishing",
                "Financial Fraud",
                "Account Scam",
                "OTP / Account Scam",
                "Payment Scam"
            ];


            const highRisk =
                reports.filter(report =>
                    highRiskTypes.includes(
                        report.type
                    )
                ).length;


            const platformCount = {};


            reports.forEach(report => {

                const platform =
                    report.platform ||
                    "Unknown";

                platformCount[platform] =
                    (platformCount[platform] || 0) + 1;

            });


            let topPlatform =
                "No data yet";


            const platforms =
                Object.keys(platformCount);


            if (platforms.length > 0) {

                topPlatform =
                    platforms.sort(
                        (a, b) =>
                            platformCount[b] -
                            platformCount[a]
                    )[0];

            }


            res.json({

                total: total,

                highRisk: highRisk,

                topPlatform:
                    topPlatform

            });

        } catch (error) {

            console.error(
                "Stats Error:",
                error
            );

            res.status(500).json({

                error:
                    "Could not load statistics."

            });

        }

    }
);


/* =========================
   START SERVER
========================= */

app.listen(PORT, () => {

    console.log(`
=================================

🛡️ ScamShield is running!

Open:
http://localhost:${PORT}

=================================
`);

});