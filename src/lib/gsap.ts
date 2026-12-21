"use client";

import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Register plugins once; import gsap from here everywhere else.
gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);

export { gsap, Flip, ScrollTrigger, useGSAP };
