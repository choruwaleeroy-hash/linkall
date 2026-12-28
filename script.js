"use strict";

const DEFAULT_DOWNLOAD_URL = "./downloads/linkall.apk";
const UPDATE_MANIFEST_URL = "./app-update.json";

const downloadButton = document.getElementById("downloadButton");
const downloadStatus = document.getElementById("downloadStatus");
const downloadMeta = document.getElementById("downloadMeta");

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

function configureDownload(url, versionText) {
    downloadButton.href = url;
    downloadButton.setAttribute("download", "LinkAll.apk");
    downloadButton.removeAttribute("aria-disabled");

    downloadStatus.textContent = "Download LinkAll for Android.";
    downloadMeta.textContent = versionText;
}

async function loadLatestAppRelease() {
    configureDownload(
        DEFAULT_DOWNLOAD_URL,
        "Android app - Checking latest version..."
    );

    try {
        const manifestUrl = new URL(
            UPDATE_MANIFEST_URL,
            window.location.href
        );

        manifestUrl.searchParams.set("_", Date.now().toString());

        const response = await fetch(manifestUrl.toString(), {
            cache: "no-store",
            headers: {
                "Accept": "application/json",
                "Cache-Control": "no-cache"
            }
        });

        if (!response.ok) {
            throw new Error("Update manifest request failed.");
        }

        const release = await response.json();

        if (
            release.enabled !== true ||
            typeof release.latestVersion !== "string" ||
            !Number.isInteger(Number(release.latestBuildNumber)) ||
            typeof release.apkUrl !== "string"
        ) {
            throw new Error("Update manifest is invalid.");
        }

        const apkUrl = new URL(
            release.apkUrl,
            window.location.href
        );

        if (apkUrl.protocol !== "https:") {
            throw new Error("APK download must use HTTPS.");
        }

        configureDownload(
            apkUrl.toString(),
            `Android app - Version ${release.latestVersion}`
        );
    } catch (error) {
        console.error("Could not load the latest LinkAll release:", error);

        configureDownload(
            DEFAULT_DOWNLOAD_URL,
            "Android app - Version information unavailable"
        );
    }
}

loadLatestAppRelease();