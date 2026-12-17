import { createJiti } from "jiti";
import assert from 'node:assert';
import { test } from 'node:test';
const jiti = createJiti(import.meta.url);

const {
  adaptLayoutForMobile,
  calculateDrawParams,
  calculateContainSize,
  calculateExportConfig,
} = await jiti.import('../src/layout/layoutMath.ts');

test('calculateDrawParams - handles uncropped fill correctly', () => {
  const video = { videoWidth: 1280, videoHeight: 960 };
  const camConfig = {
    x: 10,
    y: 20,
    w: 640,
    h: 480,
    objectFit: 'fill',
    crop: { top: 0, right: 0, bottom: 0, left: 0 },
  };

  const params = calculateDrawParams(video, camConfig);
  assert.strictEqual(params.sx, 0);
  assert.strictEqual(params.sy, 0);
  assert.strictEqual(params.sw, 1280);
  assert.strictEqual(params.sh, 960);
  assert.strictEqual(params.dx, 10);
  assert.strictEqual(params.dy, 20);
  assert.strictEqual(params.dw, 640);
  assert.strictEqual(params.dh, 480);
});

test('calculateDrawParams - applies crop percentages correctly', () => {
  const video = { width: 1000, height: 1000 };
  const camConfig = {
    x: 0,
    y: 0,
    w: 500,
    h: 500,
    objectFit: 'fill',
    crop: { top: 10, bottom: 20, left: 5, right: 15 },
  };

  const params = calculateDrawParams(video, camConfig);
  assert.strictEqual(params.sx, 50); // 5% of 1000
  assert.strictEqual(params.sy, 100); // 10% of 1000
  assert.strictEqual(params.sw, 800); // 1000 - 50 - 150
  assert.strictEqual(params.sh, 700); // 1000 - 100 - 200
});

test('calculateDrawParams - letterboxes in contain mode when source is wider', () => {
  // 16:9 source in 1:1 destination
  const video = { width: 1600, height: 900 };
  const camConfig = {
    x: 0,
    y: 0,
    w: 800,
    h: 800,
    objectFit: 'contain',
  };

  const params = calculateDrawParams(video, camConfig);
  assert.strictEqual(params.dw, 800);
  assert.strictEqual(params.dh, 450); // 800 / (16/9)
  assert.strictEqual(params.dy, 175); // (800 - 450) / 2
});

test('calculateContainSize - maintains aspect ratio within container boundaries', () => {
  // 4:3 (1.333...) inside 1920x1080 (16:9 wider container) -> height constrained
  const size1 = calculateContainSize(1920, 1080, 4 / 3);
  assert.strictEqual(size1.height, 1080);
  assert.strictEqual(size1.width, 1440);

  // 4:3 inside 600x800 (taller container) -> width constrained
  const size2 = calculateContainSize(600, 800, 4 / 3);
  assert.strictEqual(size2.width, 600);
  assert.strictEqual(size2.height, 450);
});

test('calculateExportConfig - computes canvas dimensions and respects visibleCameras override', () => {
  const mockConfig = {
    canvas: { aspectRatio: '4:3', backgroundColor: '#111111' },
    cameras: {
      front: {
        enabled: true,
        position: { x: 0, y: 0, width: 50, height: 50 },
        zIndex: 1,
      },
      back: {
        enabled: true,
        position: { x: 50, y: 0, width: 50, height: 50 },
        zIndex: 1,
      },
    },
  };

  // User hid the front camera
  const exportConfig = calculateExportConfig(mockConfig, 1280, 960, {
    visibleCameras: { front: false, back: true },
  });

  assert.strictEqual(exportConfig.width, 2560);
  assert.strictEqual(exportConfig.height, 1920);
  assert.strictEqual(exportConfig.backgroundColor, '#111111');
  assert.strictEqual(exportConfig.cameras.front.visible, false);
  assert.strictEqual(exportConfig.cameras.back.visible, true);
  assert.strictEqual(exportConfig.cameras.back.x, 1280);
  assert.strictEqual(exportConfig.cameras.back.w, 1280);
});

function mobileFixture() {
  return {
    canvas: { aspectRatio: '6:3', backgroundColor: '#000000' },
    cameras: {
      front: {
        enabled: true,
        position: { x: 29, y: 0, width: 42, height: 57.4 },
        zIndex: 11,
        objectFit: 'cover',
      },
      back: {
        enabled: true,
        position: { x: 30.9, y: 54.3, width: 37.6, height: 54.4 },
        zIndex: 10,
        objectFit: 'cover',
      },
      left_repeater: {
        enabled: true,
        position: { x: 67, y: 51.8, width: 33, height: 48.2 },
        zIndex: 3,
      },
      right_repeater: {
        enabled: true,
        position: { x: 0, y: 52, width: 33, height: 48 },
        zIndex: 3,
      },
      left_pillar: {
        enabled: true,
        position: { x: 0, y: 0, width: 33, height: 50 },
        zIndex: 10,
      },
      right_pillar: {
        enabled: true,
        position: { x: 67, y: 0, width: 33, height: 50 },
        zIndex: 10,
      },
    },
  };
}

test('adaptLayoutForMobile - uses a portrait canvas and stacks cameras', () => {
  const source = mobileFixture();
  const adapted = adaptLayoutForMobile(source, { hasPillarCameras: true });

  // Input is not mutated
  assert.strictEqual(source.canvas.aspectRatio, '6:3');
  assert.deepStrictEqual(source.cameras.front.position, {
    x: 29,
    y: 0,
    width: 42,
    height: 57.4,
  });

  assert.strictEqual(adapted.canvas.aspectRatio, '3:4');

  // Largest camera (front) becomes the primary top view
  assert.deepStrictEqual(adapted.cameras.front.position, {
    x: 0,
    y: 0,
    width: 100,
    height: 55,
  });

  // All other visible cameras fit below the primary view
  const others = [
    'back',
    'left_repeater',
    'right_repeater',
    'left_pillar',
    'right_pillar',
  ];
  for (const name of others) {
    const pos = adapted.cameras[name].position;
    assert.strictEqual(adapted.cameras[name].enabled, true);
    assert.ok(pos.y >= 55, `${name} starts below primary view`);
    assert.ok(pos.y + pos.height <= 100.0001, `${name} stays in canvas`);
    assert.ok(pos.x + pos.width <= 100.0001, `${name} stays in canvas`);
  }
});

test('adaptLayoutForMobile - hides pillars without footage and respects hidden cameras', () => {
  const source = mobileFixture();
  const adapted = adaptLayoutForMobile(source, {
    hasPillarCameras: false,
    hiddenCameras: ['back'],
  });

  assert.strictEqual(adapted.cameras.left_pillar.enabled, false);
  assert.strictEqual(adapted.cameras.right_pillar.enabled, false);
  assert.strictEqual(adapted.cameras.back.enabled, false);

  const visible = Object.entries(adapted.cameras)
    .filter(([, cam]) => cam.enabled)
    .map(([name]) => name)
    .sort();
  assert.deepStrictEqual(visible, ['front', 'left_repeater', 'right_repeater']);
});

test('adaptLayoutForMobile - single camera fills the whole portrait canvas', () => {
  const source = mobileFixture();
  const adapted = adaptLayoutForMobile(source, {
    hasPillarCameras: false,
    hiddenCameras: ['back', 'left_repeater', 'right_repeater'],
  });

  assert.deepStrictEqual(adapted.cameras.front.position, {
    x: 0,
    y: 0,
    width: 100,
    height: 100,
  });
});
