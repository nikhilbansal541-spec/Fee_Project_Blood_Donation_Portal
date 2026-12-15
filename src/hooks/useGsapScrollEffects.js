import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../three/webglUtils";

gsap.registerPlugin(ScrollTrigger);

export function useGsapScrollEffects(containerRef, triggerKey, isPaused = false) {
  useEffect(() => {
    if (isPaused || !containerRef.current) return;

    const root = containerRef.current;
    if (prefersReducedMotion()) {
      const hiddenEls = root.querySelectorAll("main section, main article, .card-glow");
      hiddenEls.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }

    const timer = window.setTimeout(() => {
      if (!containerRef.current) return;

      const ctx = gsap.context(() => {
        const targets = Array.from(
          root.querySelectorAll("main > div > div > section")
        );

        targets.forEach((section, index) => {
          const rect = section.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.92) {
            gsap.set(section, { opacity: 1, y: 0 });
            return;
          }

          gsap.fromTo(
            section,
            { opacity: 0.05, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              delay: Math.min((index % 3) * 0.05, 0.12),
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: section,
                start: "top 92%",
                once: true
              }
            }
          );
        });

        const parallaxItems = Array.from(
          root.querySelectorAll("[data-gsap-parallax]")
        );
        parallaxItems.forEach((el) => {
          const depth = Number(el.getAttribute("data-gsap-parallax") || 20);
          gsap.fromTo(
            el,
            { y: depth * -0.4 },
            {
              y: depth * 0.6,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true
              }
            }
          );
        });

        ScrollTrigger.refresh();
      }, containerRef);

      containerRef.current.__gsapCtx = ctx;
    }, 180);

    return () => {
      window.clearTimeout(timer);
      if (containerRef.current?.__gsapCtx) {
        containerRef.current.__gsapCtx.revert();
        containerRef.current.__gsapCtx = null;
      }
    };
  }, [containerRef, triggerKey, isPaused]);
}
