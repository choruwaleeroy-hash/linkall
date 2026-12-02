"use strict";

const APP_DOWNLOAD_URL = "./downloads/linkall.apk";
const APP_VERSION = "1.0.0+1";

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

async function checkOfficialRelease() {
    try {
        const response = await fetch(APP_DOWNLOAD_URL, {
            method: "HEAD",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("APK not available.");
        }

        downloadButton.href = APP_DOWNLOAD_URL;
        downloadButton.setAttribute("download", "LinkAll.apk");
        downloadButton.removeAttribute("aria-disabled");

        downloadStatus.textContent = "The official Android release is ready.";
        downloadMeta.textContent = `Android app · Version ${APP_VERSION}`;
    } catch {
        downloadButton.removeAttribute("href");
        downloadButton.removeAttribute("download");
        downloadButton.setAttribute("aria-disabled", "true");

        downloadStatus.textContent =
            "The official Android release is being prepared. Downloads will be available here soon.";

        downloadMeta.textContent =
            `Android app · Version ${APP_VERSION} · Release pending`;
    }
}

checkOfficialRelease();
