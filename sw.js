const CACHE_NAME = 'ks-labs-v77';
const CORE_SHELL = [
  './',
  './index.html',
  './assets/living-soul.js',
  './wire-vi.html',
  './lv-perf.html',
  './lv-arch.html',
  './lv-errors.html',
  './lv-quickdrop.html',
  './lv-surgeon.html',
  './lv-icon.html',
  './lv-fsm.html',
  './lv-clad.html',
  './lv-synth.html',
  './chip-escape.html',
  './lv-quiz.html',
  './bench-race.html',
  './bench-live.html',
  './seq-lab.html',
  './logic-lab.html',
  './rf-smith.html',
  './cable-hell.html',
  './scpi-synth.html',
  './mission-ctrl.html',
  './lidar-sumo.html',
  './assets/cad/gripper.json',
  './pid-lab.html',
  './assets/voice-nav.js',
  './assets/lv-graph.js',
  './remote.html',
  './twin3d.html',
  './scope.html',
  './field-rush.html',
  './arch-gen.html',
  './assets/remote-bus.js',
  './assets/xray-curtain.js',
  './assets/cad/mechatronics_twin.json',
  './assets/cad/rf_gimbal.json',
  './404.html',
  './portfolio-app.js',
  './report-kit.js',
  './site.css',
  './assets/tour/tour-i18n.json',
  './labs.html',
  './labview-diff.html',
  './bench-debug.html',
  './rack-builder.html',
  './blog-labview-diff-studio.html',
  './og-labview-diff.png',
  './blog.html',
  './about.html',
  './now.html',
  './challenges.html',
  './card.html',
  './cases.html',
  './services.html',
  './voice-brief.html',
  './guestbook.html',
  './certificate.html',
  './ask-widget.js',
  './chaos-kit.js',
  './fun.html',
  './assets/og-fun.png',
  './assets/kiran-voice-brief.mp3',
  './assets/kiran-voice-brief.json',
  './kiran-shivakumar.vcf',
  './assets/kiran-card-qr.png',
  './assets/kiran-business-card.png',
  './tools.html',
  './feed.xml',
  './blog-3d-hil-ate-voice-bus.html',
  './blog-dost-ai-multi-device-os.html',
  './blog-wear-scar-yolo-labview.html',
  './blog-hal-mixed-vendor-ate.html',
  './blog-labview-dataflow-browser.html',
  './crew-hub.js',
  './recruiter-studio.js',
  './dost-advanced.js',
  './lab-nav.js',
  './manifest.json',
  './hil-rack.html',
  './rack-tour.html',
  './dataflow.html',
  './openate.html',
  './edgevibe.html',
  './plc-ladder.html',
  './tdms-plotter.html',
  './omnicomm.html',
  './slam.html',
  './vision.html',
  './posture.html',
  './gesture.html',
  './speed-trap.html',
  './dost-ai.html',
  './dost-privacy.html',
  './assets/dost-play-qr.png',
  './dost-manifest.json',
  './dost-icon-192.png',
  './dost-icon-512.png',
  './resume.html',
  './og-preview.png',
  './og-vision.png',
  './og-labs.png',
  './og-demo.gif'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Network-first with cache fallback so fresh GitHub Pages deploys apply immediately
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
  );
});
