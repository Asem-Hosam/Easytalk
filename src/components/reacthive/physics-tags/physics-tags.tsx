"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Matter from "matter-js";

export type PhysicsTagsProps = {
  /** The words on the tags. */
  tags: string[];
  /** Classes for every tag: size, colours, border. Tags are pill-shaped. */
  tagClassName?: string;
  /** Classes per tag, matched by index. To colour tags differently, keep colours out of tagClassName and set them all here. */
  tagClassNames?: string[];
  /** How strongly they fall; 1 is Earth-like for a screen-sized box. */
  gravity?: number;
  /** How much they bounce, 0 to 1. */
  bounce?: number;
  className?: string;
  /** Anything else in the box, under the tags: a title, a logo. Mark an element data-solid and it becomes a fixed
   *  shape the tags land on and bounce off, matched to its box (an inline-block word fits its letters closely). */
  children?: ReactNode;
};

/**
 * Tags that fall into a pile: when the box scrolls into view the tags drop in from above, tumble and
 * settle on the floor, and on screens with a mouse you can grab them, throw them about and stack
 * them. The tags are ordinary HTML (real text, any styling) with a physics body each; matter.js runs
 * the simulation and every frame moves the tags to match. It only simulates while on screen. With
 * reduced motion the tags sit in a tidy row instead. Elements you put inside marked data-solid stay put and the tags
 * pile up on them.
 */
export function PhysicsTags({
  tags,
  tagClassName = "rounded-full bg-white px-6 py-3 text-2xl text-black",
  tagClassNames = [],
  gravity = 1,
  bounce = 0.35,
  className = "",
  children,
}: PhysicsTagsProps) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const els = [...host.querySelectorAll<HTMLElement>("[data-tag]")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      host.dataset.still = "";
      return;
    }
    const { Engine, Bodies, Composite, Body, Mouse, MouseConstraint, Sleeping } = Matter;
    // Sleeping lets a settled pile rest, so the loop can stop until something touches it.
    const engine = Engine.create({
      gravity: { x: 0, y: gravity, scale: 0.001 },
      enableSleeping: true,
    });
    let bodies: Matter.Body[] = [];
    let walls: Matter.Body[] = [];
    let solids: Matter.Body[] = [];
    let sizes: [number, number][] = [];
    let raf = 0;
    let started = false;
    let visible = false;
    let running = false;
    let last = 0;
    let acc = 0;

    const build = () => {
      Composite.clear(engine.world, false);
      const w = host.clientWidth;
      const h = host.clientHeight;
      const t = 200;
      walls = [
        Bodies.rectangle(w / 2, h + t / 2, w * 3, t, { isStatic: true }),
        Bodies.rectangle(-t / 2, h / 2, t, h * 4, { isStatic: true }),
        Bodies.rectangle(w + t / 2, h / 2, t, h * 4, { isStatic: true }),
      ];
      // Each tag drops from a random spot above the box, a little after the one before.
      sizes = els.map((el) => [el.offsetWidth, el.offsetHeight]);
      bodies = els.map((el, i) => {
        const [bw, bh] = sizes[i];
        const x = bw / 2 + Math.random() * Math.max(1, w - bw);
        const y = -bh - i * (bh * 0.9) - Math.random() * 80;
        const body = Bodies.rectangle(x, y, bw, bh, {
          chamfer: { radius: bh / 2 },
          restitution: bounce,
          friction: 0.3,
          frictionAir: 0.012,
          density: 0.002,
        });
        Body.setAngle(body, (Math.random() - 0.5) * 0.8);
        return body;
      });
      Composite.add(engine.world, [...walls, ...bodies]);
      placeSolids();
    };

    // Fixed shapes for anything marked data-solid, measured from layout (not transforms, so an entrance
    // animation on it doesn't shift them) where it sits in the box.
    const placeSolids = () => {
      if (solids.length) Composite.remove(engine.world, solids);
      solids = [...host.querySelectorAll<HTMLElement>("[data-solid]")]
        .map((el) => {
          let x = 0,
            y = 0;
          for (
            let n: HTMLElement | null = el;
            n && n !== host;
            n = n.offsetParent as HTMLElement | null
          ) {
            x += n.offsetLeft;
            y += n.offsetTop;
          }
          return { x, y, w: el.offsetWidth, h: el.offsetHeight };
        })
        .filter((r) => r.w && r.h)
        .map((r) =>
          Bodies.rectangle(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, {
            isStatic: true,
            friction: 0.4,
            chamfer: { radius: Math.min(r.w, r.h) * 0.12 },
          }),
        );
      Composite.add(engine.world, solids);
    };

    // Dragging, only where there's a real mouse, so it never blocks scrolling on a phone.
    let mouse: Matter.Mouse | null = null;
    if (window.matchMedia("(pointer: fine)").matches) {
      mouse = Mouse.create(host);
      // Let the page scroll with the wheel as usual.
      const m = mouse as Matter.Mouse & { mousewheel?: EventListener };
      if (m.mousewheel) {
        host.removeEventListener("wheel", m.mousewheel);
        host.removeEventListener("mousewheel", m.mousewheel);
        host.removeEventListener("DOMMouseScroll", m.mousewheel);
      }
    }

    // Steps the world at a steady 60 a second whatever the screen's rate, and moves the tags to match. The loop
    // stops off screen, and once every tag is asleep with nothing held; a pointer, resize or coming back wakes it.
    const STEP = 1000 / 60;
    const tick = (now: number) => {
      if (!visible) {
        running = false;
        return;
      }
      acc = Math.min(acc + (now - last), STEP * 4);
      last = now;
      while (acc >= STEP) {
        Engine.update(engine, STEP);
        acc -= STEP;
      }
      bodies.forEach((b, i) => {
        const [bw, bh] = sizes[i];
        els[i].style.transform =
          `translate(${b.position.x - bw / 2}px, ${b.position.y - bh / 2}px) rotate(${b.angle}rad)`;
      });
      const held = mouse && mouse.button !== -1;
      if (!held && bodies.every((b) => b.isSleeping)) running = false;
      else raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!started || running || !visible) return;
      running = true;
      last = performance.now();
      acc = 0;
      raf = requestAnimationFrame(tick);
    };
    // A pointer near the pile wakes the tags it might touch, so a drag never starts on a sleeping body.
    const stir = () => {
      bodies.forEach((b) => Sleeping.set(b, false));
      wake();
    };

    const start = () => {
      if (started) return;
      started = true;
      build();
      if (mouse)
        Composite.add(
          engine.world,
          MouseConstraint.create(engine, {
            mouse,
            constraint: { stiffness: 0.2, render: { visible: false } },
          }),
        );
      host.dataset.live = "";
      wake();
    };
    // Starts the first time it's well in view; pauses while off screen.
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !started) start();
        else wake();
      },
      { threshold: 0.3 },
    );
    io.observe(host);

    // A resize rebuilds the walls around the new size, keeping the tags where they are.
    const ro = new ResizeObserver(() => {
      if (!started) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      Body.setPosition(walls[0], { x: w / 2, y: h + 100 });
      Body.setPosition(walls[2], { x: w + 100, y: h / 2 });
      placeSolids();
      stir();
    });
    ro.observe(host);
    // A web font swapping in changes the solids' size.
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive || !started) return;
      placeSolids();
      stir();
    });
    if (mouse) {
      host.addEventListener("pointerdown", stir);
      host.addEventListener("pointermove", wake);
    }

    return () => {
      alive = false;
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      host.removeEventListener("pointerdown", stir);
      host.removeEventListener("pointermove", wake);
      Engine.clear(engine);
      if (mouse) Mouse.clearSourceEvents(mouse);
    };
  }, [tags, gravity, bounce]);

  return (
    <div ref={box} className={`group relative overflow-hidden select-none ${className}`}>
      {children}
      <ul className="contents">
        {tags.map((t, i) => (
          <li
            key={`${t}-${i}`}
            data-tag
            className={`absolute top-0 left-0 cursor-grab whitespace-nowrap opacity-0 will-change-transform group-data-[live]:opacity-100 group-data-[still]:static group-data-[still]:m-1 group-data-[still]:inline-block group-data-[still]:opacity-100 active:cursor-grabbing ${tagClassName} ${tagClassNames[i] ?? ""}`}
          >
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
