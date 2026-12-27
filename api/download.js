"use strict";

module.exports = async function (req, res) {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed" });
    }

    // Accept browser requests originating from this website only.
    const origin = req.headers.origin;
    const host = req.headers.host;

    if (!origin || !host) {
        return res.status(403).json({ error: "Invalid request origin" });
    }

    try {
        const originUrl = new URL(origin);

        if (originUrl.host !== host || !["https:", "http:"].includes(originUrl.protocol)) {
            return res.status(403).json({ error: "Invalid request origin" });
        }
    } catch {
        return res.status(403).json({ error: "Invalid request origin" });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
        return res.status(500).json({ error: "Server configuration error" });
    }

    try {
        const response = await fetch(
            `${supabaseUrl}/rest/v1/rpc/record_app_download`,
            {
                method: "POST",
                headers: {
                    "apikey": serviceKey,
                    "Authorization": `Bearer ${serviceKey}`,
                    "Content-Type": "application/json"
                },
                body: "{}"
            }
        );

        if (!response.ok) {
            throw new Error(`Supabase returned ${response.status}`);
        }

        const count = Number(await response.text());

        if (!Number.isSafeInteger(count) || count < 1) {
            throw new Error("Invalid download count");
        }

        return res.status(200).json({
            success: true,
            totalDownloads: count,
            downloadUrl: "/downloads/linkall.apk"
        });
    } catch (error) {
        console.error("Download tracking error:", error.message);
        return res.status(502).json({ error: "Unable to record download" });
    }
};
