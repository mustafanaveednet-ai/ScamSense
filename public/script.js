/* =========================
   SCAMSHIELD AI SCANNER
========================= */

async function scanMessage() {

    const message =
        document.getElementById("message").value.trim();

    const result =
        document.getElementById("result");

    const riskTitle =
        document.getElementById("riskTitle");

    const riskScore =
        document.getElementById("riskScore");

    const riskFill =
        document.getElementById("riskFill");

    const reasons =
        document.getElementById("reasons");

    const advice =
        document.getElementById("advice");

    const riskIcon =
        document.getElementById("riskIcon");


    if (!message) {

        alert("Please enter a message first.");

        return;
    }


    result.classList.remove("hidden");

    riskIcon.textContent = "🤖";

    riskTitle.textContent =
        "AI is analyzing...";

    riskScore.textContent = "";

    riskFill.style.width = "0%";

    riskFill.classList.remove(
        "low",
        "medium",
        "high"
    );

    reasons.innerHTML =
        "<div class='reason'>Analyzing message...</div>";

    advice.textContent = "";


    try {

        const response =
            await fetch("/api/analyze", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: message
                })

            });


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.error ||
                "Analysis failed."
            );

        }


        const score =
            Math.max(
                0,
                Math.min(
                    100,
                    Number(data.risk_score)
                )
            );


        /* =========================
           RISK LEVEL
        ========================= */

        if (data.risk_level === "HIGH") {

            riskIcon.textContent = "🚨";

            riskTitle.textContent =
                "HIGH RISK — Possible Scam";

            riskFill.classList.add("high");

        }

        else if (data.risk_level === "MEDIUM") {

            riskIcon.textContent = "⚠️";

            riskTitle.textContent =
                "SUSPICIOUS — Be Careful";

            riskFill.classList.add("medium");

        }

        else {

            riskIcon.textContent = "🟢";

            riskTitle.textContent =
                "LOW RISK — No Major Red Flags";

            riskFill.classList.add("low");

        }


        /* =========================
           SCORE
        ========================= */

        riskScore.textContent =
            `AI Risk Score: ${score}%`;

        riskFill.style.width =
            score + "%";


        /* =========================
           SUMMARY
        ========================= */

        reasons.innerHTML = "";


        const summary =
            document.createElement("div");

        summary.className = "reason";

        summary.textContent =
            "🔎 " +
            (
                data.summary ||
                "No summary available."
            );


        reasons.appendChild(summary);


        /* =========================
           RED FLAGS
        ========================= */

        if (Array.isArray(data.red_flags)) {

            data.red_flags.forEach(flag => {

                const div =
                    document.createElement("div");

                div.className = "reason";

                div.textContent =
                    "⚠️ " + flag;

                reasons.appendChild(div);

            });

        }


        /* =========================
           ADVICE
        ========================= */

        advice.textContent =
            data.advice ||
            "Do not share passwords, OTPs or banking information.";

    }


    catch (error) {

        console.error(error);

        riskIcon.textContent = "❌";

        riskTitle.textContent =
            "Analysis Failed";

        riskScore.textContent = "";

        riskFill.style.width = "0%";

        riskFill.classList.remove(
            "low",
            "medium",
            "high"
        );

        reasons.innerHTML =
            "<div class='reason'>Something went wrong while contacting ScamShield AI.</div>";

        advice.textContent =
            "Check that your server is running and your API key is configured.";

    }

}



/* =========================
   SCAM SIMULATOR
========================= */

function quizAnswer(isScam) {

    const result =
        document.getElementById("quizResult");


    if (isScam) {

        result.textContent =
            "🎉 Correct! Urgency, suspicious links and requests for information are major red flags.";

    }

    else {

        result.textContent =
            "❌ Not quite! This message contains several scam indicators.";

    }

}



/* =========================
   SUBMIT SCAM REPORT
========================= */

async function submitReport() {

    const category =
        document.getElementById("reportCategory").value;

    const description =
        document.getElementById("reportDescription").value.trim();

    const amount =
        document.getElementById("reportAmount").value.trim();

    const reportMessage =
        document.getElementById("reportMessage");


    if (!category) {

        reportMessage.textContent =
            "Please select a scam category.";

        reportMessage.style.color =
            "#ef4444";

        return;

    }


    if (!description) {

        reportMessage.textContent =
            "Please describe what happened.";

        reportMessage.style.color =
            "#ef4444";

        return;

    }


    reportMessage.textContent =
        "Submitting anonymous report...";

    reportMessage.style.color =
        "#35d6ff";


    try {

        const response =
            await fetch("/api/reports", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    type: category,

                    platform:
                        "Not specified",

                    description:
                        description,

                    amount:
                        amount ||
                        "Not provided",

                    city:
                        "Not provided"

                })

            });


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.error ||
                "Report submission failed."
            );

        }


        reportMessage.textContent =
            "✅ Report submitted successfully. Thank you for helping protect others.";

        reportMessage.style.color =
            "#22c55e";


        /* CLEAR FORM */

        document.getElementById(
            "reportCategory"
        ).value = "";

        document.getElementById(
            "reportDescription"
        ).value = "";

        document.getElementById(
            "reportAmount"
        ).value = "";


        /* REFRESH COMMUNITY DATA */

        loadReports();

        loadReportStats();

    }


    catch (error) {

        console.error(error);

        reportMessage.textContent =
            "❌ Could not submit report. Please try again.";

        reportMessage.style.color =
            "#ef4444";

    }

}



/* =========================
   LOAD COMMUNITY REPORTS
========================= */

async function loadReports() {

    const reportsList =
        document.getElementById(
            "reportsList"
        );


    if (!reportsList) {
        return;
    }


    reportsList.innerHTML =
        "<div class='reason'>Loading community reports...</div>";


    try {

        const response =
            await fetch("/api/reports");


        if (!response.ok) {

            throw new Error(
                "Could not load reports."
            );

        }


        const reports =
            await response.json();


        if (
            !Array.isArray(reports) ||
            reports.length === 0
        ) {

            reportsList.innerHTML =
                "<div class='reason'>No scam reports yet. Be the first to report one.</div>";

            return;

        }


        /* newest first */

        const recentReports =
            reports
                .slice()
                .reverse()
                .slice(0, 10);


        reportsList.innerHTML = "";


        recentReports.forEach(report => {

            const card =
                document.createElement("div");

            card.className =
                "reason";


            const category =
                document.createElement("strong");

            category.textContent =
                "🚨 " +
                (
                    report.type ||
                    "Other"
                );


            const description =
                document.createElement("p");

            description.textContent =
                report.description ||
                "No description provided.";


            const amount =
                document.createElement("small");

            amount.textContent =
                "Amount lost: " +
                (
                    report.amount ||
                    "Not provided"
                );


            card.appendChild(category);

            card.appendChild(description);

            card.appendChild(amount);


            reportsList.appendChild(card);

        });

    }


    catch (error) {

        console.error(error);

        reportsList.innerHTML =
            "<div class='reason'>Community reports are temporarily unavailable.</div>";

    }

}



/* =========================
   REPORT STATISTICS
========================= */

async function loadReportStats() {

    try {

        const response =
            await fetch(
                "/api/reports/stats"
            );


        if (!response.ok) {
            return;
        }


        const data =
            await response.json();


        const total =
            document.getElementById(
                "totalReports"
            );

        const highRisk =
            document.getElementById(
                "highRiskReports"
            );

        const platforms =
            document.getElementById(
                "topPlatform"
            );


        if (total) {

            total.textContent =
                data.total || 0;

        }


        if (highRisk) {

            highRisk.textContent =
                data.highRisk || 0;

        }


        if (platforms) {

            platforms.textContent =
                data.topPlatform ||
                "No data yet";

        }

    }


    catch (error) {

        console.log(
            "Report statistics unavailable."
        );

    }

}



/* =========================
   PAGE LOAD
========================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadReports();

        loadReportStats();

    }
);
