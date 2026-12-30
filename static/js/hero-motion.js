/* Local asset, physically linked wheel rotations, finite entrance.
   Wheel coordinates are measured in the original 2172x724 synthetic truck asset. */
(() => {
  "use strict";
  const hero = document.querySelector("#hero");
  const scene = hero.querySelector(".cinematic-scene");
  const truck = hero.querySelector(".vehicle");
  const rig = hero.querySelector(".truck-rig");
  const art = hero.querySelector(".truck-art");
  const plate = hero.querySelector(".road-plate");
  const speed = hero.querySelector(".road-speed");
  const overlay = hero.querySelector(".wheel-overlay");
  const replay = hero.querySelector("#replay");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const W = 2172, H = 724;
  const duration = 2750;
  const easing = "cubic-bezier(.20,.48,.38,1)";
  // Visible near-side wheel centers, normalized photographic rim ellipses and tire radii.
  const wheels = [
    { x: 464, y: 621, rx: 43, ry: 53, radius: 96 },
    { x: 871, y: 621, rx: 35, ry: 44, radius: 91 },
    { x: 1596, y: 617, rx: 35, ry: 44, radius: 84 },
    { x: 1756, y: 615, rx: 35, ry: 44, radius: 84 },
    { x: 1910, y: 614, rx: 32, ry: 43, radius: 82 },
  ];
  let active = [], run = 0, ready = false;
  const percent = n => (n * 100) + "%";
  const rotorElements = wheels.map(w => {
    const hub = document.createElement("div");
    hub.className = "wheel-hub";
    hub.style.setProperty("--hub-x", percent(w.x / W));
    hub.style.setProperty("--hub-y", percent(w.y / H));
    hub.style.setProperty("--hub-size", percent(2 * w.ry / W));
    hub.style.setProperty("--hub-aspect", String(w.rx / w.ry));
    hub.style.setProperty("--sample-width", percent(W / (2 * w.rx)));
    hub.style.setProperty("--sample-height", percent(H / (2 * w.ry)));
    hub.style.setProperty("--sample-x", percent((w.x - w.rx) / (W - 2 * w.rx)));
    hub.style.setProperty("--sample-y", percent((w.y - w.ry) / (H - 2 * w.ry)));
    hub.style.setProperty("--truck-image", "url(" + JSON.stringify(art.getAttribute("src")) + ")");
    const rotor = document.createElement("div");
    rotor.className = "wheel-rotor";
    hub.append(rotor);
    overlay.append(hub);
    return rotor;
  });
  function cancelAnimations() {
    run++;
    for (const animation of active) animation.cancel();
    active = [];
    hero.classList.remove("is-driving");
    // At rest show the unmodified photograph, not mismatched cutout pixels.
    overlay.style.visibility = "hidden";
  }
  function playEntrance() {
    cancelAnimations();
    hero.classList.add("is-ready");
    if (!ready || reduced.matches || typeof truck.animate !== "function") return;
    const current = run;
    const vehicleWidth = truck.getBoundingClientRect().width;
    const distance = Math.max(0, scene.clientWidth - truck.offsetLeft + 24);
    if (!vehicleWidth || !distance) return;
    hero.classList.add("is-driving");
    overlay.style.visibility = "visible";
    const opts = {duration, easing, fill:"both"};
    const add = (el, frames, options=opts) => {
      const a = el.animate(frames, options);
      active.push(a);
      return a;
    };
    // Exact same time curve for travel and rotation: no sliding wheels.
    const travel = add(truck, [
      {transform: "translate3d(" + distance + "px,0,0)"},
      {transform: "translate3d(0,0,0)"}
    ]);
    rotorElements.forEach((el,i) => {
      const screenRadius = wheels[i].radius * vehicleWidth / W;
      const turn = -distance / screenRadius * 180 / Math.PI;
      add(el,[{transform:"rotate(0deg)"},{transform:"rotate("+turn+"deg)"}]);
    });
    // Slight background travel follows the vehicle then comes to rest.
    add(plate, [{transform:"translate3d(-4.6%,0,0)"},
                {transform:"translate3d(0,0,0)"}]);
    // Tiny suspension compression at the final brake, no artificial bounce in translation.
    add(rig,[
      {transform:"rotate(0deg)",offset:0},
      {transform:"rotate(0deg)",offset:.54},
      {transform:"rotate(-.34deg)",offset:.72},
      {transform:"rotate(.12deg)",offset:.86},
      {transform:"rotate(0deg)",offset:1}
    ],{duration,easing:"linear",fill:"both"});
    add(speed,[
      {opacity:0,transform:"translate3d(-22%,0,0) skewY(-2deg)",offset:0},
      {opacity:.64,transform:"translate3d(-2%,0,0) skewY(-2deg)",offset:.21},
      {opacity:.32,transform:"translate3d(11%,0,0) skewY(-2deg)",offset:.52},
      {opacity:0,transform:"translate3d(28%,0,0) skewY(-2deg)",offset:.84},
      {opacity:0,transform:"translate3d(28%,0,0) skewY(-2deg)",offset:1}
    ],{duration,easing:"linear",fill:"both"});
    // All animation timelines share the same start time; only transforms/opacity animate.
    const start = document.timeline.currentTime;
    for (const a of active) if (start != null) a.startTime = start;
    travel.finished.then(() => {
      if (run !== current) return;
      cancelAnimations();
    }).catch(() => {});
  }
  overlay.style.visibility = "hidden";
  replay.addEventListener("click",playEntrance);
  reduced.addEventListener?.("change",() => {
    cancelAnimations();
    hero.classList.add("is-ready");
  });
  // Decoding prevents a blank cutout entering before its pixels are ready.
  async function boot() {
    try { if (art.decode) await art.decode(); else if (!art.complete) await new Promise((resolve,reject) => { art.addEventListener("load",resolve,{once:true}); art.addEventListener("error",reject,{once:true}); }); }
    catch { hero.classList.add("is-ready"); return; }
    ready = !!art.naturalWidth;
    if (ready) playEntrance(); else hero.classList.add("is-ready");
  }
  boot();
})();
