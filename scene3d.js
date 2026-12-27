// 3D backdrops: a DNA helix on the home page, a floating medical cross elsewhere.
// Loaded only when the page has [data-3d], WebGL works, and the visitor allows motion.
(function () {
  var host = document.querySelector('[data-3d]');
  if (!host || !window.THREE) return;
  var T = window.THREE;
  var mode = host.getAttribute('data-3d');
  var renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  var canvas = renderer.domElement;
  canvas.className = 'scene3d';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 16);

  scene.add(new T.AmbientLight(0xffffff, 0.35));
  var key = new T.DirectionalLight(0xffe6d6, 1.1); key.position.set(5, 6, 8); scene.add(key);
  var rim = new T.PointLight(0x8fc2b1, 1.4, 40); rim.position.set(-8, -4, 4); scene.add(rim);
  var warm = new T.PointLight(0xe8798a, 1.2, 40); warm.position.set(8, -2, 6); scene.add(warm);

  var rose = new T.MeshStandardMaterial({ color: 0xe8798a, roughness: 0.35, metalness: 0.15, emissive: 0x3a0d16, emissiveIntensity: 0.6 });
  var sage = new T.MeshStandardMaterial({ color: 0x8fc2b1, roughness: 0.35, metalness: 0.15, emissive: 0x0d2620, emissiveIntensity: 0.6 });
  var bone = new T.MeshStandardMaterial({ color: 0xefe7da, roughness: 0.6, metalness: 0, transparent: true, opacity: 0.55 });

  var group = new T.Group();
  scene.add(group);

  if (mode === 'helix') {
    var n = 34, h = 15, turns = 2.3, r = 2.3;
    var ball = new T.SphereGeometry(0.28, 24, 16);
    var rung = new T.CylinderGeometry(0.06, 0.06, 1, 10);
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1), a = t * turns * Math.PI * 2, y = (t - 0.5) * h;
      var p1 = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      var p2 = new T.Vector3(Math.cos(a + Math.PI) * r, y, Math.sin(a + Math.PI) * r);
      var s1 = new T.Mesh(ball, rose); s1.position.copy(p1); group.add(s1);
      var s2 = new T.Mesh(ball, sage); s2.position.copy(p2); group.add(s2);
      var c = new T.Mesh(rung, bone);
      c.position.copy(p1).add(p2).multiplyScalar(0.5);
      c.scale.y = p1.distanceTo(p2);
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      group.add(c);
    }
    group.rotation.z = 0.5;
  } else {
    var s = new T.Shape(), u = 1, w = 3 * u;
    s.moveTo(-u, w); s.lineTo(u, w); s.lineTo(u, u); s.lineTo(w, u); s.lineTo(w, -u); s.lineTo(u, -u);
    s.lineTo(u, -w); s.lineTo(-u, -w); s.lineTo(-u, -u); s.lineTo(-w, -u); s.lineTo(-w, u); s.lineTo(-u, u); s.closePath();
    var geo = new T.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 });
    geo.center();
    var deep = new T.MeshStandardMaterial({ color: 0xc8475f, roughness: 0.42, metalness: 0.2, emissive: 0x2a0710, emissiveIntensity: 0.5 });
    var cross = new T.Mesh(geo, deep);
    group.add(cross);
    var edges = new T.LineSegments(new T.EdgesGeometry(geo, 30), new T.LineBasicMaterial({ color: 0xefe7da, transparent: true, opacity: 0.25 }));
    cross.add(edges);
  }

  // Drifting specks for depth.
  var dots = new T.BufferGeometry(), cnt = 260, pos = new Float32Array(cnt * 3);
  for (var k = 0; k < cnt; k++) {
    pos[k * 3] = (Math.random() - 0.5) * 30;
    pos[k * 3 + 1] = (Math.random() - 0.5) * 18;
    pos[k * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
  }
  dots.setAttribute('position', new T.BufferAttribute(pos, 3));
  var field = new T.Points(dots, new T.PointsMaterial({ color: 0xefe7da, size: 0.05, transparent: true, opacity: 0.5 }));
  scene.add(field);

  var mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', function (e) {
    tx = (e.clientX / window.innerWidth - 0.5);
    ty = (e.clientY / window.innerHeight - 0.5);
  }, { passive: true });

  function size() {
    var w = host.clientWidth, hh = host.clientHeight;
    renderer.setSize(w, hh, false);
    camera.aspect = w / hh;
    // Shift the camera's frame (not the object) so it faces us head-on but sits right of the text.
    var vh = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
    var wide = w > 860;
    var shift = wide ? (mode === 'helix' ? 0.26 : 0.3) : 0.22;
    camera.setViewOffset(w, hh, -w * shift, 0, w, hh);
    if (mode === 'helix') group.scale.setScalar(Math.min(1, vh / 15) * (wide ? 0.85 : 0.8));
    else group.scale.setScalar(Math.min(1.1, vh / 9.5) * (wide ? 0.95 : 0.6));
    camera.updateProjectionMatrix();
  }
  var ro = new ResizeObserver(size); ro.observe(host);
  size();

  var visible = true;
  var vio = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) loop(); });
  vio.observe(host);

  var last = performance.now(), running = false;
  function loop() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    if (mode === 'helix') {
      group.rotation.y += dt * 0.35;
    } else {
      group.rotation.y = Math.sin(now / 2600) * 1.05 - 0.35;
      group.rotation.x = 0.28 + Math.sin(now / 3300) * 0.18;
      group.rotation.z = Math.sin(now / 4100) * 0.12;
      group.position.y = Math.sin(now / 1600) * 0.35;
    }
    field.rotation.y += dt * 0.02;
    camera.position.x = mx * 1.6;
    camera.position.y = -my * 1.4;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if (visible && !document.hidden) requestAnimationFrame(frame);
    else running = false;
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && visible) { last = performance.now(); loop(); } });
  host.classList.add('has-3d');
  loop();
})();
