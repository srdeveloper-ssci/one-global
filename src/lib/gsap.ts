"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Register plugins once; import gsap from here everywhere else.
gsap.registerPlugin(ScrollTrigger, useGSAP);

/** For endless tweens (`repeat: -1`): run only while `trigger` (their section) is on screen. */
export const whileOnScreen = (trigger: Element | null): ScrollTrigger.Vars => ({
  trigger,
  start: "top bottom",
  end: "bottom top",
  toggleActions: "play pause resume pause",
});

export { gsap, ScrollTrigger, useGSAP };
