# FluidOS Spatial Computing Browser

This feature adds spatial computing capabilities to Playwright, inspired by [Fluid.so](https://fluid.so)'s multi-window VR/MR workspace paradigm.

## What's New

Playwright now supports creating and managing multiple browser windows positioned in 3D space, enabling:

- **Multi-Window Workspaces**: Manage up to 11 simultaneous browser windows in VR/MR
- **3D Positioning**: Place and move windows freely in 3D space
- **Auto-Arrange Layouts**: Arc, grid, cascade, circle, and custom layouts
- **VR Environments**: Customize immersive environments with lighting and skyboxes
- **Reality Blending**: Switch between passthrough, immersive, and surround modes
- **Workspace Persistence**: Save and restore complete window configurations

## Quick Start

```typescript
import { chromium } from '@playwright/test';

// Create spatial context
const browser = await chromium.launch();
const context = await browser.newContext({
  spatial: {
    enabled: true,
    maxWindows: 11,
    realityMode: 'immersive'
  }
});

// Create windows in 3D space
const window1 = await context.spatial.createWindow({
  url: 'https://example.com',
  position: { x: -1, y: 0, z: -2.5 }
});

const window2 = await context.spatial.createWindow({
  url: 'https://playwright.dev',
  position: { x: 1, y: 0, z: -2.5 }
});

// Auto-arrange windows
await context.spatial.arrangeWindows({
  layout: 'arc',
  radius: 3
});

// Save workspace
await context.spatial.saveWorkspace('research-mode');
```

## Files Added

### Core Implementation
- `packages/playwright-core/src/server/spatial/spatialTypes.ts` - Type definitions
- `packages/playwright-core/src/server/spatial/spatialManager.ts` - Multi-window management logic
- `packages/playwright-core/src/server/spatial/spatialContext.ts` - Public API wrapper

### Integration
- Modified `packages/playwright-core/src/server/browserContext.ts` - Added spatial property
- Modified `packages/playwright-core/src/server/types.ts` - Extended BrowserContextOptions
- Modified `packages/playwright-core/src/client/types.ts` - Client-side type definitions
- Modified `packages/playwright-core/types/types.d.ts` - Public API types

### Documentation & Examples
- `docs/spatial-computing.md` - Complete documentation
- `examples/spatial-browser-demo.ts` - Interactive demo
- `tests/library/spatial-context.spec.ts` - Test suite

## Key Features

### 1. Multi-Window Management

```typescript
// Create multiple windows
const pages = await Promise.all([
  context.spatial.createWindow({ url: 'https://site1.com' }),
  context.spatial.createWindow({ url: 'https://site2.com' }),
  context.spatial.createWindow({ url: 'https://site3.com' })
]);

console.log(context.spatial.windowCount); // 3
```

### 2. 3D Positioning

```typescript
// Position windows in 3D space
await context.spatial.moveWindow(page, {
  x: 1.5,  // Right
  y: 0.5,  // Up
  z: -3    // Away
});

// Get window position
const info = context.spatial.getWindowInfo(page);
console.log(info.position); // { x: 1.5, y: 0.5, z: -3 }
```

### 3. Layout Strategies

```typescript
// Arc layout (default)
await context.spatial.arrangeWindows({ layout: 'arc' });

// Grid layout
await context.spatial.arrangeWindows({ layout: 'grid', spacing: 1.5 });

// Custom positions
await context.spatial.arrangeWindows({
  layout: 'custom',
  positions: [
    { x: -2, y: 1, z: -3 },
    { x: 2, y: 1, z: -3 }
  ]
});
```

### 4. VR Environments

```typescript
// Set environment
await context.spatial.setEnvironment({
  name: 'Mountain Sunset',
  sky: '#FF6B35',
  lighting: {
    ambient: 0.5,
    intensity: 1.0
  },
  aiSkybox: 'A cozy mountain cabin at sunset'
});
```

### 5. Reality Blending

```typescript
// Passthrough mode - see real world
await context.spatial.setRealityMode('passthrough');

// Immersive mode - full VR
await context.spatial.setRealityMode('immersive');

// Surround mode - hybrid
await context.spatial.setRealityMode('surround');
```

### 6. Workspace Persistence

```typescript
// Save current configuration
await context.spatial.saveWorkspace('dev-environment');

// Load later
await context.spatial.loadWorkspace('dev-environment');

// List saved workspaces
const workspaces = context.spatial.listWorkspaces();
console.log(workspaces); // ['dev-environment', 'research-mode', ...]
```

## Architecture

### Coordinate System

```
        Y (Up)
        |
        |
        |_______ X (Right)
       /
      /
     Z (Forward)
```

- **Comfortable viewing**: `z = -2` to `z = -4`
- **Eye level**: `y = 0`
- **Horizontal spread**: `x = -2` to `x = 2`

### Layout Algorithms

- **Arc**: Windows in horizontal arc (Fluid.so default)
- **Grid**: 2D grid arrangement
- **Cascade**: Stacked with offset
- **Circle**: Full 360° circle around user
- **Custom**: Manual positioning

### Workspace Storage

Workspaces are saved to `~/.playwright/spatial-workspaces/` as JSON files containing:
- Window URLs and positions
- Environment settings
- Reality mode
- Metadata

## Use Cases

### 1. Multi-Source Research
```typescript
// Open multiple research sources
await context.spatial.createWindow({ url: 'https://wikipedia.org' });
await context.spatial.createWindow({ url: 'https://scholar.google.com' });
await context.spatial.createWindow({ url: 'https://arxiv.org' });
await context.spatial.arrangeWindows({ layout: 'arc' });
```

### 2. Dashboard Monitoring
```typescript
// Monitor multiple dashboards in grid
for (const dashboard of dashboardURLs) {
  await context.spatial.createWindow({ url: dashboard });
}
await context.spatial.arrangeWindows({ layout: 'grid' });
```

### 3. Cross-Window Testing
```typescript
test('multi-window interaction', async ({ browser }) => {
  const context = await browser.newContext({
    spatial: { enabled: true }
  });

  const source = await context.spatial.createWindow({
    url: 'http://source.test',
    position: { x: -1, y: 0, z: -2 }
  });

  const dest = await context.spatial.createWindow({
    url: 'http://dest.test',
    position: { x: 1, y: 0, z: -2 }
  });

  // Test cross-window functionality
  await source.click('#send-data');
  await expect(dest.locator('#received')).toBeVisible();
});
```

## API Reference

### SpatialContextOptions

```typescript
interface SpatialContextOptions {
  enabled: boolean;
  maxWindows?: number;        // Default: 11
  environment?: SpatialEnvironment;
  realityMode?: RealityMode;  // 'passthrough' | 'immersive' | 'surround'
  defaultLayout?: WindowLayout;
  windowFollow?: boolean;
}
```

### SpatialAPI Methods

| Method | Description |
|--------|-------------|
| `createWindow(options?)` | Create new spatial window |
| `closeWindow(page)` | Close specific window |
| `moveWindow(page, position)` | Move window to position |
| `resizeWindow(page, size)` | Resize window |
| `arrangeWindows(options)` | Auto-arrange all windows |
| `setEnvironment(env)` | Set VR environment |
| `getEnvironment()` | Get current environment |
| `setRealityMode(mode)` | Set reality blending |
| `getRealityMode()` | Get current mode |
| `saveWorkspace(name)` | Save configuration |
| `loadWorkspace(name)` | Load configuration |
| `listWorkspaces()` | List saved workspaces |
| `deleteWorkspace(name)` | Delete workspace |
| `closeAllWindows()` | Close all windows |

### Properties

- `spatial.windows` - Array of all pages
- `spatial.windowCount` - Number of open windows

## Testing

Run the test suite:

```bash
npm test tests/library/spatial-context.spec.ts
```

Try the interactive demo:

```bash
npx ts-node examples/spatial-browser-demo.ts
```

## Limitations

- Maximum 11 windows (configurable)
- Positions stored as metadata (VR runtime integration needed for actual rendering)
- AI skybox generation requires external service
- VR hardware not required for testing spatial APIs

## Future Enhancements

Planned features:
- Desk portal mode
- Per-window browser engine selection
- Fluid Link desktop streaming
- Voice command support
- Hand gesture recognition
- Collaborative workspaces

## Inspiration

This feature is inspired by [Fluid.so](https://fluid.so), a spatial browser that pioneered multi-window VR/MR workspaces. Key concepts adapted:

- Up to 11 simultaneous windows
- 3D spatial positioning
- Arc layout as default
- Environment customization
- Reality blending modes
- Workspace persistence

## Learn More

- **Documentation**: `docs/spatial-computing.md`
- **Demo**: `examples/spatial-browser-demo.ts`
- **Tests**: `tests/library/spatial-context.spec.ts`
- **Fluid.so**: https://fluid.so

---

**FluidOS**: Infinite Canvas, Intelligently Automated 🌊🤖
