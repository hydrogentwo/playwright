/**
 * FluidOS Spatial Browser Demo
 *
 * This example demonstrates the spatial computing features
 * inspired by Fluid.so's multi-window VR/MR workspace.
 */

import { chromium } from '@playwright/test';

async function main() {
  console.log('🌊 FluidOS Spatial Browser Demo\n');

  // Launch browser with spatial computing enabled
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    spatial: {
      enabled: true,
      maxWindows: 11,
      environment: {
        name: 'Tranquil Workspace',
        lighting: {
          ambient: 0.5,
          intensity: 1.0
        }
      },
      realityMode: 'immersive',
      defaultLayout: 'arc'
    }
  });

  const spatial = context.spatial!;

  console.log('✅ Spatial context created');
  console.log(`   Reality Mode: ${spatial.getRealityMode()}`);
  console.log(`   Environment: ${spatial.getEnvironment()?.name}\n`);

  // Demo 1: Create multiple windows
  console.log('📦 Creating spatial windows...');

  const window1 = await spatial.createWindow({
    url: 'https://playwright.dev',
    position: { x: -1.5, y: 0, z: -2.5 }
  });
  console.log('   ✓ Window 1: Playwright Docs (left)');

  const window2 = await spatial.createWindow({
    url: 'https://github.com/microsoft/playwright',
    position: { x: 0, y: 0, z: -2 }
  });
  console.log('   ✓ Window 2: GitHub Repo (center)');

  const window3 = await spatial.createWindow({
    url: 'https://www.npmjs.com/package/playwright',
    position: { x: 1.5, y: 0, z: -2.5 }
  });
  console.log('   ✓ Window 3: npm Package (right)');

  console.log(`\n   Total windows: ${spatial.windowCount}\n`);

  // Wait a moment to see the windows
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Demo 2: Rearrange windows
  console.log('🎨 Arranging windows in arc layout...');
  await spatial.arrangeWindows({
    layout: 'arc',
    radius: 3,
    spacing: 0.5
  });
  console.log('   ✓ Arc layout applied\n');

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Demo 3: Change to grid layout
  console.log('🎨 Switching to grid layout...');
  await spatial.arrangeWindows({
    layout: 'grid',
    spacing: 1.5
  });
  console.log('   ✓ Grid layout applied\n');

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Demo 4: Change environment
  console.log('🌅 Changing environment...');
  await spatial.setEnvironment({
    name: 'Sunset Workspace',
    sky: '#FF6B35',
    lighting: {
      ambient: 0.7,
      intensity: 0.9
    }
  });
  console.log('   ✓ Environment updated to Sunset Workspace\n');

  // Demo 5: Change reality mode
  console.log('👁️  Switching reality modes...');

  await spatial.setRealityMode('passthrough');
  console.log('   ✓ Passthrough mode (see real world)');
  await new Promise(resolve => setTimeout(resolve, 1500));

  await spatial.setRealityMode('surround');
  console.log('   ✓ Surround mode (hybrid)');
  await new Promise(resolve => setTimeout(resolve, 1500));

  await spatial.setRealityMode('immersive');
  console.log('   ✓ Immersive mode (full VR)\n');

  // Demo 6: Move individual window
  console.log('🚀 Moving center window...');
  await spatial.moveWindow(window2, { x: 0, y: 0.5, z: -1.5 });
  console.log('   ✓ Window moved closer and higher\n');

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Demo 7: Resize window
  console.log('📏 Resizing left window...');
  await spatial.resizeWindow(window1, { width: 1920, height: 1080 });
  console.log('   ✓ Window resized to 1920x1080\n');

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Demo 8: Save workspace
  console.log('💾 Saving workspace...');
  await spatial.saveWorkspace('demo-workspace');
  console.log('   ✓ Workspace saved as "demo-workspace"\n');

  // Demo 9: List workspaces
  const workspaces = spatial.listWorkspaces();
  console.log('📋 Available workspaces:');
  workspaces.forEach(name => console.log(`   - ${name}`));
  console.log('');

  // Demo 10: Close windows and reload workspace
  console.log('🔄 Testing workspace reload...');
  await spatial.closeAllWindows();
  console.log(`   ✓ All windows closed (count: ${spatial.windowCount})`);

  await new Promise(resolve => setTimeout(resolve, 1000));

  await spatial.loadWorkspace('demo-workspace');
  console.log(`   ✓ Workspace loaded (count: ${spatial.windowCount})\n`);

  await new Promise(resolve => setTimeout(resolve, 3000));

  // Demo 11: Custom layout
  console.log('🎯 Applying custom layout...');
  await spatial.arrangeWindows({
    layout: 'custom',
    positions: [
      { x: -2, y: 0.5, z: -3 },
      { x: 0, y: -0.5, z: -2 },
      { x: 2, y: 0.5, z: -3 }
    ]
  });
  console.log('   ✓ Custom triangle layout applied\n');

  await new Promise(resolve => setTimeout(resolve, 3000));

  // Demo 12: Window info
  console.log('ℹ️  Window information:');
  spatial.windows.forEach((page, index) => {
    const info = spatial.getWindowInfo(page);
    if (info) {
      console.log(`   Window ${index + 1}:`);
      console.log(`     Position: (${info.position.x}, ${info.position.y}, ${info.position.z})`);
      console.log(`     Size: ${info.size.width}x${info.size.height}`);
    }
  });
  console.log('');

  // Cleanup
  console.log('🧹 Cleaning up...');
  spatial.deleteWorkspace('demo-workspace');
  console.log('   ✓ Demo workspace deleted');

  await context.close();
  await browser.close();

  console.log('\n✨ Demo complete! Spatial browser closed.\n');
  console.log('🌊 FluidOS: Infinite Canvas, Intelligently Automated');
}

main().catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});
