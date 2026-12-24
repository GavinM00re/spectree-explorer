/* The full decision tree as a growing thing: a trunk, boughs that fork at every answer, and leaves where the drawn paths stop. Three.js draws it. */
(function (global) {
  "use strict";
  const BARK = ["#7a4a2e","#84512f","#935d3b","#a26b45","#b07a52"], PATH = "#ff9a2e", ASH = "#93a39f", NIGHT = "#1f4a4a";
  const GREENS = ["#2e8b4a","#25733f","#1f6340","#3a9a4f"], GROUND = -300;
  // The same number for the same branch every time, so the tree keeps its shape when more of it is opened.
  const chance = (id, salt) => { const x = Math.sin(id * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };

  function create(host, on) {
    const T = global.SpecTreeThree, still = matchMedia("(prefers-reduced-motion:reduce)");
    if (!T) throw new Error("Three.js could not load.");
    const {Vector3} = T, UP = new Vector3(0,1,0);
    const renderer = new T.WebGLRenderer({antialias:true, alpha:true}), canvas = renderer.domElement;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(36,1,5,16000), controls = new T.OrbitControls(camera,canvas);
    const ring = document.createElement("div"), tags = ["pt-tag","pt-tag pt-tag-hover"].map(name => Object.assign(document.createElement("div"),{className:name,hidden:true}));
    ring.className = "pt-ring"; ring.hidden = true;
    renderer.setPixelRatio(Math.min(2,global.devicePixelRatio || 1));
    host.append(canvas,ring,...tags);
    scene.fog = new T.Fog(NIGHT,1000,4000);
    scene.add(new T.HemisphereLight("#fffaf0","#8fa58c",2.7));
    const sun = new T.DirectionalLight("#fff1cf",1.5); sun.position.set(-500,900,600); scene.add(sun);
    Object.assign(controls,{enableDamping:!still.matches,dampingFactor:.09,minDistance:60,maxDistance:9000,maxPolarAngle:Math.PI*.56,autoRotate:!still.matches,autoRotateSpeed:.35});

    let grown = null, state = null, places = new Map(), directions = new Map(), selected = null, hovered = null, flight = 0, dirty = true, shown = true, reach = 800;

    // Every branch owns a patch of the sky around the trunk. Its answers share that patch by how many compounds they hold,
    // so later branches stay inside their bough and no two boughs cross.
    function layout({ids, root, children, depth, count, fine}) {
      const patches = new Map([[root,[0,Math.PI*2,-.02,1]]]), away = [0];
      places = new Map([[root,new Vector3()]]); directions = new Map([[root,UP.clone()]]); reach = 0;
      for (let d = 1; d <= 90; d++) away[d] = away[d-1] + (fine ? 34 : 52) + 125*.8**(d-1);
      const share = (list, patch) => {
        if (list.length === 1) { patches.set(list[0],patch); return; }
        const weights = list.map(id => count[id]**.55), half = weights.reduce((a,b) => a+b,0)/2;
        let cut = 1, sum = weights[0];
        while (cut < list.length-1 && sum + weights[cut]/2 < half) sum += weights[cut++];
        const part = sum/(half*2), [a0,a1,z0,z1] = patch, middle = Math.sqrt(1-((z0+z1)/2)**2);
        if ((a1-a0)*middle > Math.acos(Math.max(-1,z0))-Math.acos(Math.min(1,z1))) {
          const a = a0+(a1-a0)*part; share(list.slice(0,cut),[a0,a,z0,z1]); share(list.slice(cut),[a,a1,z0,z1]);
        } else {
          const z = z0+(z1-z0)*part; share(list.slice(0,cut),[a0,a1,z0,z]); share(list.slice(cut),[a0,a1,z,z1]);
        }
      };
      for (const id of ids) {
        const [a0,a1,z0,z1] = patches.get(id), level = depth[id]-depth[root], kids = children(id);
        if (level) {
          const a = a0+(a1-a0)*(.5+(chance(id,1)-.5)*.2), z = z0+(z1-z0)*(.5+(chance(id,2)-.5)*.2), flat = Math.sqrt(Math.max(0,1-z*z));
          // The crown twists a little as it rises, or the borders between patches would show as straight gaps.
          const far = away[level]+(away[level+1]-away[level])*(chance(id,3)-.5)*.4;
          places.set(id,new Vector3(Math.cos(a+z*1.4)*flat,z,Math.sin(a+z*1.4)*flat).multiplyScalar(far)); reach = Math.max(reach,Math.min(far,away[fine ? 20 : 9]));
        }
        if (!kids.length) continue;
        const room = level && level < 4 ? .04 : 0, da = (a1-a0)*room, dz = (z1-z0)*room; // a little air between boughs
        share(kids,[a0+da,a1-da,z0+dz,z1-dz]);
      }
    }

    // Tubes gathered into one mesh. A limb is drawn stretch by stretch; `frame` carries the ring's turn from one stretch
    // to the next, so neighbouring stretches meet ring on ring and the bark never twists or tears.
    function tubes() {
      const points = [], normals = [], colors = [], faces = [], v = new Vector3(), n = new Vector3();
      return {
        add(samples, sides, frame) { // samples: [{p, t, r, c}], t a unit tangent
          const first = points.length/3, u = frame;
          samples.forEach((s,i) => {
            u.addScaledVector(s.t,-u.dot(s.t)); if (u.lengthSq() < 1e-8) u.set(s.t.y,s.t.z,s.t.x).addScaledVector(s.t,-(s.t.x*s.t.y+s.t.y*s.t.z+s.t.z*s.t.x));
            u.normalize(); v.crossVectors(s.t,u);
            for (let j = 0; j < sides; j++) {
              const a = j/sides*Math.PI*2; n.set(0,0,0).addScaledVector(u,Math.cos(a)).addScaledVector(v,Math.sin(a));
              points.push(s.p.x+n.x*s.r,s.p.y+n.y*s.r,s.p.z+n.z*s.r); normals.push(n.x,n.y,n.z); colors.push(s.c.r,s.c.g,s.c.b);
              if (i) { const a1 = first+i*sides+j, a2 = first+i*sides+(j+1)%sides; faces.push(a1-sides,a2-sides,a1,a2-sides,a2,a1); }
            }
          });
        },
        mesh(material) {
          const shape = new T.BufferGeometry();
          for (const [name,list] of [["position",points],["normal",normals],["color",colors]]) shape.setAttribute(name,new T.BufferAttribute(new Float32Array(list),3));
          shape.setIndex(new T.BufferAttribute(new Uint32Array(faces),1));
          return new T.Mesh(shape,material);
        }
      };
    }
    // A simple bent tube, for the trunk and the roots.
    function bent(from, bend, to, r0, r1, c, steps) {
      const out = [];
      for (let i = 0; i <= steps; i++) {
        const k = i/steps, m = 1-k;
        out.push({p:new Vector3().addScaledVector(from,m*m).addScaledVector(bend,2*m*k).addScaledVector(to,k*k),
          t:new Vector3().addScaledVector(from,-m).addScaledVector(bend,m-k).addScaledVector(to,k).normalize(),r:r0+(r1-r0)*k**.7,c});
      }
      return out;
    }
    // One leaf, a unit long, folded along the middle with a lighter and a darker half like the leaves of the landing page.
    const leafShape = (() => {
      const rim = [[0,0],[.2,.22],[.25,.5],[.15,.78],[0,1]], points = [], colors = [], shape = new T.BufferGeometry();
      for (const side of [-1,1]) for (let i = 0; i < 4; i++) {
        const [x0,y0] = rim[i], [x1,y1] = rim[i+1], z = x => x*.3;
        const corners = [[0,y0,0],[side*x0,y0,z(x0)],[side*x1,y1,z(x1)],[0,y0,0],[side*x1,y1,z(x1)],[0,y1,0]];
        for (const c of corners) { points.push(...c); const shade = side < 0 ? 1 : .74; colors.push(shade,shade,shade); }
      }
      shape.setAttribute("position",new T.BufferAttribute(new Float32Array(points),3)); shape.setAttribute("color",new T.BufferAttribute(new Float32Array(colors),3));
      shape.computeVertexNormals(); return shape;
    })();
    const budShape = new T.IcosahedronGeometry(1,1);
    const paint = (faded, extra) => new T.MeshLambertMaterial({transparent:!!faded,opacity:faded || 1,...extra});
    function leaves(list, material) { // [{at, along, size, spin, tint}]
      const mesh = new T.InstancedMesh(leafShape,material,list.length), turn = new T.Quaternion(), roll = new T.Quaternion(), size = new Vector3(), matrix = new T.Matrix4(), tint = new T.Color();
      list.forEach((leaf,i) => {
        turn.setFromUnitVectors(UP,leaf.along).multiply(roll.setFromAxisAngle(UP,leaf.spin));
        mesh.setMatrixAt(i,matrix.compose(leaf.at,turn,size.setScalar(leaf.size))); mesh.setColorAt(i,tint.set(leaf.tint));
      });
      mesh.frustumCulled = false; return mesh;
    }

    function ground() {
      const group = new T.Group(), disc = document.createElement("canvas"); disc.width = disc.height = 256;
      const pen = disc.getContext("2d"), glow = pen.createRadialGradient(128,128,20,128,128,128);
      glow.addColorStop(0,"#2b7a45"); glow.addColorStop(.55,"#256b41"); glow.addColorStop(.8,"#1f5a3dcc"); glow.addColorStop(1,"#1f4a4a00");
      pen.fillStyle = glow; pen.fillRect(0,0,256,256);
      const map = new T.CanvasTexture(disc); map.colorSpace = "srgb";
      const floor = new T.Mesh(new T.CircleGeometry(430,64),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false})); floor.rotation.x = -Math.PI/2; floor.position.y = GROUND;
      const wood = tubes(), brown = new T.Color(BARK[0]), at = (a,r,y) => new Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
      wood.add(bent(new Vector3(0,GROUND-4,0),new Vector3(0,GROUND*.5,0),new Vector3(0,.5,0),38,25,brown,14),14,new Vector3(1,0,0));
      for (let i = 0; i < 7; i++) { const a = i*.9+chance(i,4)*.35, far = 105+chance(i,5)*60; wood.add(bent(at(a,8,GROUND+58),at(a,34,GROUND+2),at(a+.2,far,GROUND-3),17,3,brown,10),8,new Vector3(0,1,0)); }
      const bush = [];
      for (let i = 0; i < 190; i++) {
        const a = chance(i,6)*Math.PI*2, far = 85+chance(i,7)**.7*270, lean = at(chance(i,8)*Math.PI*2,.55*chance(i,9),1).normalize();
        bush.push({at:at(a,far,GROUND-4),along:lean,size:34+chance(i,10)*50,spin:chance(i,11)*6.3,tint:GREENS[i%4]});
      }
      group.add(floor,wood.mesh(paint(0,{vertexColors:true})),leaves(bush,paint(0,{vertexColors:true,side:T.DoubleSide}))); return group;
    }
    scene.add(ground());

    function grow(next) {
      state = next; layout(next);
      if (grown) { scene.remove(grown); grown.traverse(item => { if (item.geometry && item.geometry !== leafShape && item.geometry !== budShape) item.geometry.dispose(); item.material?.dispose(); item.dispose?.(); }); }
      grown = new T.Group();
      const {ids, root, parent, depth, count, color, children, frontier, terminal, path, kept, fine} = next, quiet = path.size > 0;
      const wood = tubes(), lit = tubes(), pale = tubes(), foliage = [], bright = [], grey = [], brightBuds = [];
      const wide = id => Math.max(fine ? .55 : .75,24*Math.sqrt(count[id]/count[root])), radius = new Map([[root,25]]), slope = new Map();
      const bark = id => new T.Color(BARK[Math.max(0,Math.min(4,depth[id]-depth[root]-1))]), glow = new T.Color(PATH), ash = new T.Color(ASH);
      // A limb follows the answer with the most compounds from fork to fork as one smooth curve, the way a bough keeps
      // growing past its side branches. Every other answer starts a limb of its own from inside the one it leaves.
      const heavy = new Map(), heads = [root];
      for (const id of ids) {
        const kids = children(id); if (!kids.length) continue;
        const most = kids.reduce((a,b) => count[b] > count[a] ? b : a);
        heavy.set(id,most); for (const kid of kids) if (kid !== most) heads.push(kid);
      }
      heads.sort((a,b) => depth[a]-depth[b]); // a limb is drawn before the limbs that leave it
      for (const head of heads) {
        const nodes = [head]; while (heavy.has(nodes[nodes.length-1])) nodes.push(heavy.get(nodes[nodes.length-1]));
        const from = head === root ? null : parent[head], stops = from === null ? nodes : [from,...nodes], last = stops.length-1;
        if (!last) { directions.set(head,UP.clone()); continue; }
        const at = stops.map(id => places.get(id)), pull = at.map((p,i) => i && i < last ? at[i+1].clone().sub(at[i-1]).multiplyScalar(.5) : new Vector3());
        const reachOut = at[1].distanceTo(at[0]);
        // A side limb leaves along its parent before it bends its own way.
        if (from === null) pull[0].copy(UP).multiplyScalar(reachOut);
        else pull[0].copy(slope.get(from)).multiplyScalar(.6).addScaledVector(at[1].clone().sub(at[0]).normalize(),.4).normalize().multiplyScalar(reachOut);
        pull[last].copy(at[last]).sub(at[last-1]);
        const thick = stops.map((id,i) => i || from === null ? (id === root ? 25 : wide(id)) : Math.min(radius.get(from)*.8,wide(head)*1.3));
        const tint = stops.map((id,i) => bark(i || from === null ? id : head));
        const sides = thick[0] > 6 ? 12 : thick[0] > 2 ? 8 : fine ? (thick[0] > 1 ? 5 : 3) : 6, frame = new Vector3(1,0,0);
        stops.forEach((id,i) => { if (i || from === null) { radius.set(id,thick[i]); slope.set(id,pull[i].clone().normalize()); directions.set(id,slope.get(id)); } });
        for (let i = 0; i < last; i++) {
          const to = stops[i+1], chosen = path.has(to), out = kept && !kept(to), steps = Math.max(thick[i],thick[i+1]) > 3 ? 8 : fine ? (thick[i] > 1 ? 4 : 2) : 5, samples = [];
          for (let j = 0; j <= steps; j++) {
            const k = j/steps, k2 = k*k, k3 = k2*k, ease = k2*(3-2*k);
            const p = new Vector3().addScaledVector(at[i],2*k3-3*k2+1).addScaledVector(pull[i],k3-2*k2+k).addScaledVector(at[i+1],3*k2-2*k3).addScaledVector(pull[i+1],k3-k2);
            const t = new Vector3().addScaledVector(at[i],6*k2-6*k).addScaledVector(pull[i],3*k2-4*k+1).addScaledVector(at[i+1],6*k-6*k2).addScaledVector(pull[i+1],3*k2-2*k);
            if (t.lengthSq() < 1e-8) t.copy(at[i+1]).sub(at[i]);
            const r = thick[i]+(thick[i+1]-thick[i])*ease;
            samples.push({p,t:t.normalize(),r:chosen ? Math.max(3.6,r) : r,c:chosen ? glow : out ? ash : tint[i].clone().lerp(tint[i+1],k)});
          }
          (chosen ? lit : out ? pale : wood).add(samples,sides,frame);
        }
      }
      for (const id of ids) {
        const at = places.get(id), chosen = path.has(id), out = kept && !kept(id), along = directions.get(id) || UP, shade = color(id);
        if (!frontier.has(id)) { if (chosen && id !== root) brightBuds.push({at,size:7.5,tint:shade}); continue; }
        // A branch with more answers to open carries a spray of leaves; a finished path ends in one.
        const spray = terminal(id) ? 1 : 3;
        for (let i = 0; i < spray; i++) {
          const lean = along.clone().add(new Vector3(chance(id,20+i)-.5,chance(id,30+i)-.3,chance(id,40+i)-.5).multiplyScalar(spray > 1 ? 1.5 : .5)).normalize();
          (chosen ? bright : out ? grey : foliage).push({at,along:lean,size:chosen ? 44 : (fine ? 11 : spray > 1 ? 20 : 22)+chance(id,50+i)*(fine ? 5 : 9),spin:chance(id,60+i)*6.3,tint:out && !chosen ? ASH : shade});
        }
      }
      const both = {vertexColors:true,side:T.DoubleSide}, faint = quiet ? .13 : 0, ghost = quiet ? .07 : .2;
      const beads = (list, material) => {
        const mesh = new T.InstancedMesh(budShape,material,list.length), matrix = new T.Matrix4(), none = new T.Quaternion(), size = new Vector3(), shade = new T.Color();
        list.forEach((bud,i) => { mesh.setMatrixAt(i,matrix.compose(bud.at,none,size.setScalar(bud.size))); mesh.setColorAt(i,shade.set(bud.tint)); }); mesh.frustumCulled = false; return mesh;
      };
      grown.add(wood.mesh(paint(faint,{vertexColors:true})));
      if (foliage.length) grown.add(leaves(foliage,paint(faint,both)));
      // What the filters leave out stays in place as a grey ghost.
      if (kept) grown.add(pale.mesh(paint(ghost,{vertexColors:true,depthWrite:false})));
      if (grey.length) grown.add(leaves(grey,paint(ghost,{...both,depthWrite:false})));
      if (quiet) grown.add(lit.mesh(paint(0,{vertexColors:true})));
      if (bright.length) grown.add(leaves(bright,paint(0,both)));
      if (brightBuds.length) grown.add(beads(brightBuds,paint(0)));
      scene.add(grown); hovered = null; dirty = true;
    }

    function fly(target, position, quick) {
      controls.autoRotate = controls.autoRotate && quick === "turning"; cancelAnimationFrame(flight);
      const from = controls.target.clone(), start = camera.position.clone(), began = performance.now();
      const step = now => {
        const u = still.matches || quick ? 1 : Math.min(1,Math.max(0,now-began)/900), k = u*u*(3-2*u);
        controls.target.lerpVectors(from,target,k); camera.position.lerpVectors(start,position,k); dirty = true;
        if (u < 1) flight = requestAnimationFrame(step);
      };
      step(began+(still.matches || quick ? 1e4 : 0));
    }
    const distanceFor = radius => { const half = camera.fov*Math.PI/360; return radius/Math.sin(Math.min(half,Math.atan(Math.tan(half)*camera.aspect))); };
    const facing = () => { const way = camera.position.clone().sub(controls.target); return way.lengthSq() > 1 ? way.normalize() : new Vector3(.25,.16,1).normalize(); };
    function fit(first) {
      const way = first ? new Vector3(.25,.13,1).normalize() : facing(); way.y = Math.max(.05,Math.min(.5,way.y)); way.normalize();
      const middle = new Vector3(0,(reach+GROUND)*.46,0); fly(middle,middle.clone().addScaledVector(way,distanceFor(reach*(camera.aspect < 1 ? .93 : .77))),first ? "turning" : false);
    }
    function fitPath() {
      const box = new T.Box3(), size = new Vector3(), middle = new Vector3(), along = new Vector3(); let last = null;
      for (const id of state.path) if (places.has(id)) { box.expandByPoint(places.get(id)); last = places.get(id); }
      if (!last) return fit();
      box.getCenter(middle); box.getSize(size); along.copy(last).normalize();
      // Seen from the side, the whole path is in view.
      const way = facing(); way.addScaledVector(along,-way.dot(along)); if (way.lengthSq() < .05) way.crossVectors(along,UP);
      way.normalize(); way.y = Math.max(-.05,Math.min(.25,way.y)); way.normalize();
      fly(middle,middle.clone().addScaledVector(way,distanceFor(Math.max(120,size.length()*.64))));
    }
    // One stop on a traced path: the stretch from a question to its answer, seen from the side, while the camera circles it.
    function tour(id, toward, turn, close) {
      if (id === null) { controls.autoRotateSpeed = .35; controls.autoRotate = false; return; }
      const a = places.get(id), b = places.get(toward) || a; if (!a) return;
      const along = b.clone().sub(a), length = along.length(); if (length < 1) along.copy(directions.get(id) || UP); along.normalize();
      const side = new Vector3().crossVectors(along,UP); if (side.lengthSq() < .01) side.set(1,0,0); side.normalize();
      const lift = new Vector3().crossVectors(side,along), way = side.multiplyScalar(Math.cos(turn)).addScaledVector(lift,Math.sin(turn)).normalize();
      way.y = Math.max(.12,Math.min(.6,way.y+.2)); way.normalize();
      const middle = close ? a.clone() : a.clone().lerp(b,.5);
      const far = distanceFor(Math.max(70,close ? 90 : length*.85));
      middle.y -= far*.1; // the caption sits low on the screen, so the stretch is shown above it
      fly(middle,middle.clone().addScaledVector(way,far));
      controls.autoRotateSpeed = 1.6; controls.autoRotate = !still.matches; dirty = true;
    }
    function focus(id) {
      const at = places.get(id); if (!at) return;
      const way = facing().addScaledVector(directions.get(id),.8); way.y = Math.max(.08,way.y); way.normalize();
      fly(at.clone(),at.clone().addScaledVector(way,300+550/Math.max(1,state.depth[id]-state.depth[state.root])));
    }

    const spot = new Vector3();
    const project = id => { const at = places.get(id); if (!at) return null; spot.copy(at).project(camera); return spot.z > 1 ? null : {x:(spot.x+1)/2*host.clientWidth,y:(1-spot.y)/2*host.clientHeight,z:spot.z}; };
    function nearest(x, y, within) {
      let best = null, score = Infinity; if (!state) return null;
      for (const id of state.ids) {
        if (state.path.size && !state.path.has(id)) continue; // faded branches do not answer
        const p = project(id); if (!p) continue;
        const off = Math.hypot(p.x-x,p.y-y); if (off > within) continue;
        const rank = off+(p.z-.9)*400; if (rank < score) { score = rank; best = id; }
      }
      return best;
    }
    function mark() {
      const width = host.clientWidth, put = (item, id, text) => {
        const p = id === null ? null : project(id); item.hidden = !p || p.x < 0 || p.x > width || p.y < 0 || p.y > host.clientHeight; if (item.hidden) return;
        if (text !== undefined && item.textContent !== text) item.textContent = text;
        const half = text === undefined ? 0 : item.offsetWidth/2+6; item.style.transform = `translate(${Math.max(half,Math.min(width-half,p.x)).toFixed(1)}px,${p.y.toFixed(1)}px)`;
      };
      put(ring,selected); put(tags[0],selected,selected === null ? "" : on.label(selected)); put(tags[1],hovered === selected ? null : hovered,hovered === null ? "" : on.label(hovered));
    }
    let down = null, point = null;
    canvas.addEventListener("pointerdown",e => { cancelAnimationFrame(flight); controls.autoRotate = false; down = down ? {many:true} : {x:e.clientX,y:e.clientY,moved:false}; });
    canvas.addEventListener("pointermove",e => {
      if (down && Math.hypot(e.clientX-down.x,e.clientY-down.y) > 6) down.moved = true;
      if (e.pointerType === "mouse" && !e.buttons) { point = e; dirty = true; }
    });
    canvas.addEventListener("pointerleave",() => { point = null; if (hovered !== null) { hovered = null; dirty = true; } });
    addEventListener("pointercancel",() => { down = null; });
    addEventListener("pointerup",e => {
      const was = down; down = null; if (!was || was.moved || was.many || e.target !== canvas) return;
      const box = canvas.getBoundingClientRect(), id = nearest(e.clientX-box.left,e.clientY-box.top,e.pointerType === "mouse" ? 16 : 26);
      if (id === null) on.empty(); else on.tap(id);
    });
    canvas.addEventListener("wheel",() => { cancelAnimationFrame(flight); controls.autoRotate = false; },{passive:true});
    canvas.addEventListener("webglcontextrestored",() => { dirty = true; });
    controls.addEventListener("change",() => { dirty = true; });

    function resize() {
      const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix(); dirty = true;
    }
    function draw() {
      const far = camera.position.distanceTo(controls.target); scene.fog.near = far*.95; scene.fog.far = far+reach*2.6;
      renderer.render(scene,camera);
    }
    new ResizeObserver(() => { resize(); if (shown && dirty) { dirty = false; draw(); mark(); } }).observe(host); resize();
    let before = performance.now(), slow = 0;
    requestAnimationFrame(function frame(now) {
      requestAnimationFrame(frame); const passed = Math.min(.1,(now-before)/1000); before = now;
      if (!shown || document.hidden) return;
      // A computer that cannot keep up gets a coarser picture, and the tree stands still until it is turned by hand.
      slow = passed > .055 ? slow+1 : Math.max(0,slow-1);
      if (slow > 25) { slow = 0; controls.autoRotate = false; if (renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); resize(); } }
      controls.update(passed); if (!dirty) return; dirty = false;
      if (point) { const box = canvas.getBoundingClientRect(); hovered = nearest(point.clientX-box.left,point.clientY-box.top,14); canvas.style.cursor = hovered === null ? "grab" : "pointer"; }
      draw(); mark();
    });

    return {
      grow, fit, fitPath, focus, tour,
      select(id) { selected = id; dirty = true; },
      zoom(by) { const way = camera.position.clone().sub(controls.target); fly(controls.target.clone(),controls.target.clone().add(way.setLength(Math.max(60,Math.min(9000,way.length()/by))))); },
      show(value) { shown = value; host.style.visibility = value ? "" : "hidden"; dirty = true; if (value) resize(); },
      png: () => new Promise(done => { renderer.setClearColor(NIGHT,1); draw(); canvas.toBlob(blob => { renderer.setClearColor(0,0); dirty = true; done(blob); }); }),
      at: project
    };
  }
  global.SpecTreePathTree3D = {create};
})(window);
