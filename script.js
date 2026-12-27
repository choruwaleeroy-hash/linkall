"use strict";

const APP_VERSION = "1.0.0+1";
const APK_URL = "/downloads/linkall.apk";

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
    downloadCount.textContent =
        `${new Intl.NumberFormat().format(count)} downloads`;
}

async function loadDownloadCount() {
    try {
        const response = await fetch("/api/download-count", {
            method: "GET",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Unable to load download count");
        }

        const data = await response.json();

        if (!Number.isSafeInteger(data.totalDownloads) ||
            data.totalDownloads < 0) {
            throw new Error("Invalid download count");
        }

        displayDownloadCount(data.totalDownloads);
    } catch (error) {
        console.error("Download count:", error);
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
        const response = await fetch("/api/download", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: "{}"
        });

        if (!response.ok) {
            throw new Error("Unable to register download");
        }

        const data = await response.json();

        if (!data.success || data.downloadUrl !== APK_URL) {
            throw new Error("Invalid download response");
        }

        displayDownloadCount(data.totalDownloads);
        downloadStatus.textContent = "Your LinkAll download is starting.";

        window.location.assign(data.downloadUrl);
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
