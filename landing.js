"use strict";

document.documentElement.classList.add("js");
const NOANIM = location.search.includes("noanim");

const phrases = [
  "Describe what to create or edit…",
  "Create a GCP architecture with a private GKE cluster…",
  "Turn this Terraform into a network diagram…",
  "Add a decision node after the intake step…",
];
let pi = 0, ci = 0, deleting = false;
const typed = document.getElementById("typed");

function tick() {
  const cur = phrases[pi];
  if (!deleting) {
    ci++;
    typed.textContent = cur.slice(0, ci);
    if (ci === cur.length) { deleting = true; setTimeout(tick, 2100); return; }
    setTimeout(tick, 34 + Math.random() * 40);
  } else {
    ci--;
    typed.textContent = cur.slice(0, ci);
    if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; setTimeout(tick, 350); return; }
    setTimeout(tick, 14);
  }
}
if (NOANIM) {
  typed.textContent = phrases[0];
} else {
  tick();
}

const nav = document.getElementById("topnav");
window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 8);
}, { passive: true });

const reveals = document.querySelectorAll(".reveal");
if (NOANIM || !("IntersectionObserver" in window)) {
  reveals.forEach((el) => el.classList.add("in"));
} else {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }
  }, { threshold: 0.12 });
  reveals.forEach((el) => io.observe(el));
}

const track = document.getElementById("logoTrack");
if (track) {
  track.innerHTML += track.innerHTML;
}
