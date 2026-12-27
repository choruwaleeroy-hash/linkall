"use strict";

module.exports = async function (req, res) {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

    if (req.method !== "GET") {
        res.setHeader("Allow", "GET");
        return res.status(405).json({ error: "Method not allowed" });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
        return res.status(500).json({ error: "Server configuration error" });
    }

    try {
        const response = await fetch(
            `${supabaseUrl}/rest/v1/rpc/get_app_download_count`,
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

        if (!Number.isSafeInteger(count) || count < 0) {
            throw new Error("Invalid download count");
        }

        return res.status(200).json({ totalDownloads: count });
    } catch (error) {
        console.error("Download count error:", error.message);
        return res.status(502).json({ error: "Unable to retrieve download count" });
    }
};
