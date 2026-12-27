"use strict";

const APP_VERSION = "1.0.0+1";
const APK_URL = "/downloads/linkall.apk";

const SUPABASE_URL = "https://gkpeewaigjowoxywkefx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_qhyFYJZSDya6DSMCOdTn6w_rQNOUl2B";

const downloadButton = document.getElementById("downloadButton");
const downloadStatus = document.getElementById("downloadStatus");
const downloadMeta = document.getElementById("downloadMeta");
const downloadCount = document.getElementById("downloadCount");

document.getElementById("year").textContent = new Date().getFullYear();

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
    );
});

navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
    });
});

function displayDownloadCount(count) {
    if (!Number.isSafeInteger(count) || count < 0) {
        throw new Error("Invalid download count returned by Supabase");
    }

    downloadCount.textContent =
        `${new Intl.NumberFormat().format(count)} downloads`;
}

async function callSupabaseRpc(functionName) {
    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/rpc/${functionName}`,
        {
            method: "POST",
            headers: {
                "apikey": SUPABASE_PUBLISHABLE_KEY,
                "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
                "Content-Type": "application/json"
            },
            body: "{}",
            cache: "no-store"
        }
    );

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `Supabase ${functionName} failed (${response.status}): ${errorText}`
        );
    }

    const result = await response.json();
    const count = Number(result);

    if (!Number.isSafeInteger(count) || count < 0) {
        throw new Error("Supabase returned an invalid download count");
    }

    return count;
}

async function loadDownloadCount() {
    try {
        const count = await callSupabaseRpc("get_app_download_count");
        displayDownloadCount(count);
    } catch (error) {
        console.error("Download count loading error:", error);
        downloadCount.textContent = "Download count unavailable";
    }
}

downloadButton.href = APK_URL;
downloadButton.setAttribute("download", "LinkAll.apk");
downloadButton.removeAttribute("aria-disabled");

downloadStatus.textContent = "Download LinkAll for Android.";
downloadMeta.textContent = `Android app · Version ${APP_VERSION}`;

downloadButton.addEventListener("click", async event => {
    event.preventDefault();

    if (downloadButton.dataset.loading === "true") {
        return;
    }

    downloadButton.dataset.loading = "true";
    downloadButton.style.pointerEvents = "none";
    downloadStatus.textContent = "Preparing your download...";

    try {
        try {
            const updatedCount = await callSupabaseRpc("record_app_download");
            displayDownloadCount(updatedCount);
            downloadStatus.textContent =
                "Your LinkAll download is starting.";
        } catch (counterError) {
            console.error("Download counter update error:", counterError);
            downloadStatus.textContent =
                "Download starting. The download count could not be updated.";
        }

        window.location.assign(APK_URL);
    } catch (error) {
        console.error("Download error:", error);
        downloadStatus.textContent =
            "Download could not be started. Please try again.";
    } finally {
        downloadButton.dataset.loading = "false";
        downloadButton.style.pointerEvents = "";
    }
});

loadDownloadCount();
