
(() => {
  const shell = document.getElementById("posterShell");
  const button = document.getElementById("gyroButton");
  const root = document.documentElement;

  let gyroActive = false;
  let raf = null;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function render() {
    currentX += (targetX - currentX) * 0.10;
    currentY += (targetY - currentY) * 0.10;

    const rotateY = currentX * 10.5;
    const rotateX = currentY * -9.5;

    root.style.setProperty("--mx", currentX.toFixed(3));
    root.style.setProperty("--my", currentY.toFixed(3));
    root.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
    root.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
    root.style.setProperty("--shine-x", `${(50 + currentX * 35).toFixed(1)}%`);
    root.style.setProperty("--shine-y", `${(50 + currentY * 30).toFixed(1)}%`);
    root.style.setProperty("--shadow-x", `${(-currentX * 18).toFixed(1)}px`);
    root.style.setProperty("--shadow-y", `${(24 + currentY * 10).toFixed(1)}px`);

    raf = requestAnimationFrame(render);
  }

  function setFromPointer(event) {
    if (gyroActive) return;
    const rect = shell.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    targetX = clamp(nx, -1, 1);
    targetY = clamp(ny, -1, 1);
  }

  function resetPointer() {
    if (!gyroActive) {
      targetX = 0;
      targetY = 0;
    }
  }

  function onOrientation(event) {
    if (!gyroActive) return;

    const gamma = clamp(event.gamma ?? 0, -35, 35);
    const beta = clamp((event.beta ?? 0) - 45, -35, 35);

    targetX = gamma / 35;
    targetY = beta / 35;
  }

  async function enableGyro() {
    try {
      if (
        typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function"
      ) {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission !== "granted") {
          throw new Error("permission denied");
        }
      }

      gyroActive = true;
      button.classList.add("is-active");
      button.textContent = "陀螺仪已开启";
      window.addEventListener("deviceorientation", onOrientation, true);
    } catch (error) {
      button.textContent = "未获得陀螺仪权限";
      button.classList.remove("is-active");
    }
  }

  shell.addEventListener("pointermove", setFromPointer);
  shell.addEventListener("pointerleave", resetPointer);
  button.addEventListener("click", enableGyro);

  raf = requestAnimationFrame(render);

  window.addEventListener("beforeunload", () => {
    if (raf) cancelAnimationFrame(raf);
  });
})();
