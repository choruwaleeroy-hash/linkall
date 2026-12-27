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

downloadButton.href = APP_DOWNLOAD_URL;
downloadButton.setAttribute("download", "LinkAll.apk");
downloadButton.removeAttribute("aria-disabled");

downloadStatus.textContent =
    "Download LinkAll for Android.";

downloadMeta.textContent =
    `Android app · Version ${APP_VERSION}`;

