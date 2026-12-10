document.documentElement.classList.add('js');

const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');

if (menuToggle && navigation) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    navigation.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  }));
}

document.querySelectorAll('#year').forEach((year) => {
  year.textContent = String(new Date().getFullYear());
});

const enquiryForm = document.querySelector('#enquiry-form');
const formStatus = document.querySelector('#form-status');

if (enquiryForm) {
  enquiryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;

    const data = new FormData(enquiryForm);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const brand = String(data.get('brand') || '').trim();
    const website = String(data.get('website') || '').trim();
    const deadline = String(data.get('deadline') || '').trim();
    const service = String(data.get('service')).trim();
    const details = String(data.get('details')).trim();
    const message = [
      'Hello Studio Ember,',
      '',
      'I would like to discuss a project.',
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Brand / company: ${brand || 'Not provided'}`,
      `Website / Instagram profile: ${website || 'Not provided'}`,
      `Expected project deadline: ${deadline || 'Not provided'}`,
      `Service: ${service}`,
      '',
      'Project details:',
      details,
      '',
      'Please share a custom quotation for this brief.'
    ].join('\n');

    const submitter = event.submitter;
    if (submitter?.value === 'whatsapp') {
      const url = `https://wa.me/919864185541?text=${encodeURIComponent(message)}`;
      const opened = window.open(url, '_blank', 'noopener,noreferrer');
      if (!opened) window.location.href = url;
      if (formStatus) formStatus.textContent = 'Your enquiry is ready in WhatsApp. Review it there and tap Send.';
    } else {
      const subject = `Project enquiry from ${name} — Studio Ember`;
      window.location.href = `mailto:sarkarmanish2101@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
      if (formStatus) formStatus.textContent = 'Your enquiry is ready in your email app. Review it there and tap Send.';
    }
  });
}

(() => {
  const heroArt = document.querySelector('.hero-art');
  const canvas = heroArt?.querySelector('.ember-canvas');
  if (!heroArt || !canvas) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smallScreen = window.matchMedia('(max-width: 700px)').matches;
  if (reduceMotion || smallScreen) return;

  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
    premultipliedAlpha: false
  }) || canvas.getContext('experimental-webgl');
  if (!gl) return;

  const vertexSource = `
    attribute vec3 aPosition;
    uniform float uAngle;
    uniform vec2 uPointer;
    varying vec3 vPosition;
    varying vec3 vNormal;
    void main() {
      float spin = uAngle + uPointer.x * 0.22;
      float tilt = uPointer.y * 0.12;
      float cs = cos(spin);
      float sn = sin(spin);
      vec3 p = vec3(cs * aPosition.x + sn * aPosition.z, aPosition.y, -sn * aPosition.x + cs * aPosition.z);
      float ct = cos(tilt);
      float st = sin(tilt);
      p = vec3(p.x, ct * p.y - st * p.z, st * p.y + ct * p.z);
      float perspective = 1.0 / (1.0 + p.z * 0.12);
      vPosition = p;
      vNormal = normalize(p);
      gl_Position = vec4(p.x * 0.88 * perspective, p.y * 0.88 * perspective, p.z * 0.16, 1.0);
    }
  `;

  const fragmentSource = `
    precision mediump float;
    uniform float uTime;
    varying vec3 vPosition;
    varying vec3 vNormal;
    void main() {
      vec3 n = normalize(vNormal);
      float flowA = sin(vPosition.x * 8.5 + sin(vPosition.z * 7.0) * 1.7 + uTime * 0.13);
      float flowB = sin(vPosition.y * 10.0 + vPosition.z * 5.5 - uTime * 0.09);
      float flowC = sin(vPosition.z * 15.0 + vPosition.x * 4.0 + vPosition.y * 3.0);
      float heat = 0.48 + flowA * 0.19 + flowB * 0.13 + flowC * 0.08 + vPosition.y * 0.12;
      float light = max(dot(n, normalize(vec3(-0.42, 0.58, 0.82))), 0.0);
      float hot = smoothstep(0.58, 0.88, heat + light * 0.12);
      vec3 charcoal = vec3(0.035, 0.012, 0.008);
      vec3 ember = vec3(0.39, 0.055, 0.016);
      vec3 orange = vec3(0.92, 0.22, 0.045);
      vec3 ivory = vec3(1.0, 0.63, 0.31);
      vec3 color = mix(charcoal, ember, smoothstep(0.20, 0.72, heat));
      color = mix(color, orange, smoothstep(0.45, 0.80, heat) * 0.76);
      color = mix(color, ivory, hot * 0.58);
      float specular = pow(max(dot(reflect(-normalize(vec3(-0.42, 0.58, 0.82)), n), vec3(0.0, 0.0, 1.0)), 0.0), 20.0);
      float rim = pow(1.0 - max(n.z, 0.0), 2.2);
      color *= 0.68 + light * 0.44;
      color += vec3(1.0, 0.34, 0.12) * rim * 0.24;
      color += vec3(1.0, 0.70, 0.42) * specular * 0.36;
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  let frame = 0;
  let program;
  let currentRender = null;
  let contextLost = false;
  let listenersAttached = false;
  let targetX = 0;
  let targetY = 0;
  let pointerX = 0;
  let pointerY = 0;

  const compileShader = (type, source) => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Could not create ember shader.');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      throw new Error('Could not compile ember shader.');
    }
    return shader;
  };

  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(1, Math.round(rect.width * pixelRatio));
    const height = Math.max(1, Math.round(rect.height * pixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  };

  const initializeRenderer = () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
    currentRender = null;
    heroArt.classList.remove('webgl-ready');

    try {
    const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
    program = gl.createProgram();
    if (!program) throw new Error('Could not create ember program.');
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Could not link ember program.');

    const segments = 64;
    const rings = 40;
    const positions = [];
    const indices = [];
    for (let row = 0; row <= rings; row += 1) {
      const v = row / rings;
      const theta = v * Math.PI;
      const y = Math.cos(theta);
      const radius = Math.sin(theta);
      for (let col = 0; col <= segments; col += 1) {
        const phi = (col / segments) * Math.PI * 2;
        positions.push(radius * Math.cos(phi), y, radius * Math.sin(phi));
      }
    }
    for (let row = 0; row < rings; row += 1) {
      for (let col = 0; col < segments; col += 1) {
        const first = row * (segments + 1) + col;
        const next = first + segments + 1;
        indices.push(first, next, first + 1, next, next + 1, first + 1);
      }
    }

    const vertexBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    if (!vertexBuffer || !indexBuffer) throw new Error('Could not allocate ember geometry.');
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.useProgram(program);
    const positionLocation = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 0, 0);
    const angleLocation = gl.getUniformLocation(program, 'uAngle');
    const pointerLocation = gl.getUniformLocation(program, 'uPointer');
    const timeLocation = gl.getUniformLocation(program, 'uTime');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    resizeCanvas();
    currentRender = (now) => {
      if (document.hidden || contextLost) {
        frame = 0;
        return;
      }
      resizeCanvas();
      pointerX += (targetX - pointerX) * 0.045;
      pointerY += (targetY - pointerY) * 0.045;
      gl.clearColor(0, 0, 0, 0);
      gl.clearDepth(1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform1f(angleLocation, now * 0.00012);
      gl.uniform2f(pointerLocation, pointerX, pointerY);
      gl.uniform1f(timeLocation, now * 0.001);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      heroArt.classList.add('webgl-ready');
      frame = window.requestAnimationFrame(currentRender);
    };

      if (!document.hidden && !contextLost) {
        frame = window.requestAnimationFrame(currentRender);
      }
    } catch (error) {
      console.error('Hero WebGL initialization failed; keeping the CSS ember fallback.', error);
      window.cancelAnimationFrame(frame);
      frame = 0;
      heroArt.classList.remove('webgl-ready');
      if (program) {
        try { gl.deleteProgram(program); } catch { /* Keep the CSS ember fallback visible. */ }
        program = null;
      }
    }
  };

  if (!listenersAttached) {
    if (window.matchMedia('(pointer: fine)').matches) {
      heroArt.addEventListener('pointermove', (event) => {
        const rect = heroArt.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        heroArt.style.setProperty('--tilt-x', `${targetX * 2.2}deg`);
        heroArt.style.setProperty('--tilt-y', `${targetY * -1.6}deg`);
      });
      heroArt.addEventListener('pointerleave', () => {
        targetX = 0;
        targetY = 0;
        heroArt.style.setProperty('--tilt-x', '0deg');
        heroArt.style.setProperty('--tilt-y', '0deg');
      });
    }
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      if (!document.hidden && !contextLost && currentRender) {
        frame = window.requestAnimationFrame(currentRender);
      }
    });
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      contextLost = true;
      window.cancelAnimationFrame(frame);
      frame = 0;
      heroArt.classList.remove('webgl-ready');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      contextLost = false;
      initializeRenderer();
    });
    listenersAttached = true;
  }

  initializeRenderer();
})();

(() => {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileLayout = window.matchMedia('(max-width: 700px)').matches;
  if (!finePointer || reducedMotion || mobileLayout) return;

  document.querySelectorAll('.service-row, .work-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      const tilt = card.classList.contains('service-row') ? 1.6 : 1.25;
      card.style.setProperty('--tilt-x', `${x * tilt}deg`);
      card.style.setProperty('--tilt-y', `${y * -tilt}deg`);
      card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      card.style.setProperty('--pointer-x', '50%');
      card.style.setProperty('--pointer-y', '45%');
    });
  });
})();

(() => {
  const targets = [...document.querySelectorAll(
    '#about .about-visual, #about .about-copy > *, #contact > .eyebrow, #contact > h2, #contact > .contact-lede, #contact > .contact-buttons'
  )];
  if (!targets.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      activeObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

  targets.forEach((target, index) => {
    target.classList.add('scroll-reveal');
    target.style.setProperty('--reveal-delay', `${Math.min(index % 5, 4) * 55}ms`);
    observer.observe(target);
  });
})();
