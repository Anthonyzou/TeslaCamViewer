import { createJiti } from 'jiti';
import assert from 'node:assert';
import { test } from 'node:test';

const jiti = createJiti(process.cwd());
const { layoutStore } = await jiti.import('../src/composables/useLayout.ts');

test('layoutStore.sidebar - starts closed and toggles open/closed', () => {
  layoutStore.setSidebarOpen(false);
  assert.strictEqual(layoutStore.isSidebarOpen, false);

  layoutStore.toggleSidebar();
  assert.strictEqual(layoutStore.isSidebarOpen, true);

  layoutStore.toggleSidebar();
  assert.strictEqual(layoutStore.isSidebarOpen, false);
});

test('layoutStore.sidebar - explicit open and close', () => {
  layoutStore.setSidebarOpen(true);
  assert.strictEqual(layoutStore.isSidebarOpen, true);

  layoutStore.closeSidebar();
  assert.strictEqual(layoutStore.isSidebarOpen, false);
});

test('layoutStore.sidebar - does not disturb the active layout', () => {
  layoutStore.setLayout('layout-4-3');
  layoutStore.toggleSidebar();
  assert.strictEqual(layoutStore.layout, 'layout-4-3');
  layoutStore.closeSidebar();
});
