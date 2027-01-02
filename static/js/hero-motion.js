/* Local asset, physically linked wheel rotations, finite entrance.
   Wheel coordinates are measured in the original 1774x887 delivery truck asset. */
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
  const W = 1774, H = 887;
  const courier = hero.querySelector(".courier");
  const canvas = courier.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const sheet = new Image();
  const lastFrame = 79;
  let frameRequest, previous = -1;
  const idle = new Image();
  function drawFrame(i, source=sheet) {
    const key = source === sheet ? i : i + lastFrame + 1;
    if (previous === key || !source.naturalWidth || !ctx) return;
    const size = canvas.width;
    ctx.clearRect(0,0,size,size);
    ctx.drawImage(source,(i%8)*size,Math.floor(i/8)*size,size,size,0,0,size,size);
    previous = key;
  }
  let visible = false, idleTimer, generation = 0, smileRequested = false;
  function stopIdle() {
    smileRequested = false;
    generation++;
    clearTimeout(idleTimer);
    if (previous > lastFrame) drawFrame(lastFrame);
  }
  async function startIdle() {
    stopIdle();
    if (!visible || document.hidden || reduced.matches || !ready ||
        active.length || courier.hidden || !ctx) return;
    const id = generation;
    if (!idle.src) idle.src = new URL("idle.webp", sheet.src).href;
    try { await idle.decode(); } catch { return; }
    if (id !== generation) return;
    let breath = 0, smile = 0, adjust = 0, cycles = 2, smileUntil = 0;
    // Render only the next distinct pose. The smile can reverse mid-gesture.
    function tick() {
      // Finish settling the parcel before starting the full click response.
      if (!adjust && smileRequested) {
        smileUntil = performance.now() + 1450;
        smileRequested = false;
      }
      const react = performance.now() < smileUntil;
      let delay = 76;
      if (adjust) {
        drawFrame(48 + adjust, idle);
        adjust = (adjust + 1) % 32;
        delay = 42;
      } else if (react || smile) {
        smile = Math.min(15, Math.max(0, smile + (react ? 1 : -1)));
        drawFrame(80 + smile, idle);
        breath = 0;
        delay = smile === 15 ? 75 : 25;
      } else {
        drawFrame(breath, idle);
        breath = (breath + 1) % 48;
        if (!breath && --cycles === 0) {
          adjust = 1;
          cycles = 3 + Math.floor(Math.random()*3);
        }
      }
      idleTimer = setTimeout(tick, delay);
    }
    tick();
  }
  canvas.addEventListener("click", () => {
    if (!reduced.matches && !active.length) smileRequested = true;
  });
  const duration = 1510;
  const easing = "cubic-bezier(.29,.51,.46,1)";
  // Visible near-side wheel centers, normalized photographic rim ellipses and tire radii.
  const wheels = [
    { x: 367, y: 769, rx: 91, ry: 91, radius: 111 },
    { x: 1297, y: 779, rx: 82, ry: 82, radius: 104 },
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
    stopIdle();
    run++;
    cancelAnimationFrame(frameRequest);
    courier.querySelector(".courier-shadow").removeAttribute("style");
    drawFrame(lastFrame);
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
    const opts = {delay:240, duration, easing, fill:"both"};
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
      const turn = distance / screenRadius * 180 / Math.PI;
      add(el,[{transform:"rotate("+turn+"deg)"},{transform:"rotate(0deg)"}]);
    });
    // Lead the truck with road parallax, then settle the camera at the brake.
    const timeline = {duration:2050, fill:"both"};
    add(plate, [
      {transform:"translate3d(-5.4%,0,0)", easing:"ease-in",offset:0},
      {transform:"translate3d(-4.8%,0,0)",offset:.13,easing:"cubic-bezier(.24,.52,.42,1)"},
      {transform:"translate3d(0,0,0)",offset:.85},
      {transform:"translate3d(.1%,1px,0)",offset:.89},
      {transform:"translate3d(0,0,0)",offset:1}
    ],timeline);
    // Blend a directional shutter pass only while the cab is moving quickly.
    add(truck.querySelector(".truck-exposure"),[
      {opacity:.86},{opacity:.76,offset:.31},{opacity:.28,offset:.51},
      {opacity:0,offset:.72},{opacity:0}
    ],timeline);
    const suspension = add(rig,[
      {transform:"rotate(0deg)",offset:0},
      {transform:"rotate(0deg)",offset:.49,easing:"ease-in-out"},
      {transform:"rotate(-.46deg) scaleY(.994)",offset:.81,easing:"ease-out"},
      {transform:"rotate(.13deg) scaleY(1.002)",offset:.91,easing:"ease-in-out"},
      {transform:"rotate(0deg) scaleY(1)",offset:1}
    ],timeline);
    add(truck.querySelector(".contact-shadow"),[
      {opacity:.56,transform:"scaleX(1.08)"},{opacity:.82,offset:.63},
      {opacity:1,transform:"scaleX(.97)",offset:.81},{opacity:1,transform:"scaleX(1)"}
    ],timeline);
    add(speed,[
      {opacity:0,transform:"translateX(-35%) skewY(-2deg)"},
      {opacity:.84,offset:.23},{opacity:.44,offset:.48},
      {opacity:0,transform:"translateX(27%) skewY(-2deg)"}
    ],{duration:1510,fill:"both"});
    // The two trailing strokes use the same slant as the Parts Office mark.
    scene.querySelectorAll(".delivery-trail i").forEach((stroke,i)=>{
      add(stroke,[
        {opacity:0,transform:"translateX(2800%) skewX(-32deg)"},
        {opacity:.86,offset:.20},
        {opacity:.55,offset:.59},
        {opacity:0,transform:"translateX(750%) skewX(-32deg)"}
      ],{delay:410+i*68,duration:900,easing:"cubic-bezier(.22,.36,.37,1)",fill:"both"});
    });
    travel.finished.then(() => {
      if (current === run) overlay.style.visibility = "hidden";
    }).catch(() => {});
    let finish = suspension;
    if (sheet.naturalWidth && ctx) {
      drawFrame(0);
      const box = courier.getBoundingClientRect();
      const width = box.width;
      const curb = scene.getBoundingClientRect().left + truck.offsetLeft - box.left - width/2;
      const floor = box.top + width*.94 - truck.getBoundingClientRect().bottom;
      const step = (x,y,scale,offset) => ({
        transform:"translate3d("+x+"px,"+y+"px,0) scale("+scale+")", offset
      });
      // Start on the far side of the cab, clear the bumper, then turn inward.
      const walk = add(courier,[
        {...step(curb+width*.64,-floor-vehicleWidth*.107,.71,0),opacity:0},
        {...step(curb+width*.54,-floor-vehicleWidth*.102,.72,.04),opacity:1},
        step(curb+width*.19,-floor-vehicleWidth*.084,.765,.17),
        step(curb-width*.27,-floor-vehicleWidth*.052,.835,.36),
        {...step(curb-width*.31,-floor*.62,.89,.43),easing:"ease-in-out"},
        {...step(0,0,1,.66),opacity:1},step(0,0,1,1)
      ],{delay:1900,duration:1820,fill:"both"});
      finish = walk;
      const shadow = courier.querySelector(".courier-shadow");
      const tick = () => {
        if (current !== run) return;
        const progress = walk.effect.getComputedTiming().progress;
        if (!progress) {
          frameRequest = requestAnimationFrame(tick);
          return;
        }
        const frame = Math.round(lastFrame * progress);
        // Use the real silhouette, including the windshield slope, as a foreground matte.
        if (progress < .415) {
          const sprite = canvas.getBoundingClientRect(), cab = art.getBoundingClientRect();
          const ratio = canvas.width / sprite.width;
          previous = -1;
          drawFrame(frame);
          ctx.save();
          ctx.globalCompositeOperation = "destination-out";
          ctx.drawImage(art,(cab.left-sprite.left)*ratio,(cab.top-sprite.top)*ratio,
            cab.width*ratio,cab.height*ratio);
          ctx.restore();
          previous = -1;
        } else drawFrame(frame);
        const stride = Math.sin(6*Math.PI*Math.min(progress/.66,1))**2;
        shadow.style.opacity = Math.min(1,Math.max(0,(progress-.24)/.2))*(1-.18*stride);
        shadow.style.transform = "scaleX("+(1-.12*stride)+")";
        if (progress < 1) frameRequest = requestAnimationFrame(tick);
      };
      frameRequest = requestAnimationFrame(tick);
    }

    const start = document.timeline.currentTime;
    for (const a of active) if (start != null) a.startTime = start;
    finish.finished.then(() => {
      if (run !== current) return;
      cancelAnimations();
      startIdle();
    }).catch(() => {});
  }
  overlay.style.visibility = "hidden";
  replay.addEventListener("click",playEntrance);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .6;
    startIdle();
  }, {threshold:.6}).observe(courier);
  document.addEventListener("visibilitychange", () => startIdle());
  reduced.addEventListener?.("change",() => {
    cancelAnimations();
    hero.classList.add("is-ready");
    startIdle();
  });
  // Decoding prevents a blank cutout entering before its pixels are ready.
  async function boot() {
    sheet.src = canvas.dataset.src;
    try { await sheet.decode(); drawFrame(lastFrame); }
    catch { courier.hidden = true; }
    try { if (art.decode) await art.decode(); else if (!art.complete) await new Promise((resolve,reject) => { art.addEventListener("load",resolve,{once:true}); art.addEventListener("error",reject,{once:true}); }); }
    catch { hero.classList.add("is-ready"); return; }
    ready = !!art.naturalWidth;
    if (ready) playEntrance(); else hero.classList.add("is-ready");
  }
  boot();
})();
