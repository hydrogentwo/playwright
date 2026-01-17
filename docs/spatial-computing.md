# Spatial Computing Browser

Playwright now supports spatial computing features inspired by [Fluid.so](https://fluid.so), enabling multi-window VR/MR workspace automation. This allows you to create, manage, and automate multiple browser windows positioned in 3D space.

## Table of Contents

- [Overview](#overview)
- [Getting Started](#getting-started)
- [Core Concepts](#core-concepts)
- [API Reference](#api-reference)
- [Examples](#examples)
- [Best Practices](#best-practices)

## Overview

Spatial computing mode transforms Playwright into a multi-window workspace manager for VR/MR environments. Key features include:

- **Multi-Window Management**: Support for up to 11 simultaneous browser windows
- **3D Positioning**: Place windows freely in 3D space
- **Layout Strategies**: Auto-arrange windows using arc, grid, cascade, or circle layouts
- **VR Environments**: Customize immersive environments with skyboxes and lighting
- **Reality Blending**: Switch between passthrough, immersive, and surround modes
- **Workspace Persistence**: Save and load complete window configurations

## Getting Started

### Enabling Spatial Mode

Create a browser context with spatial computing enabled:

```typescript
import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const context = await browser.newContext({
  spatial: {
    enabled: true,
    maxWindows: 11,
    defaultLayout: 'arc',
    realityMode: 'immersive'
  }
});

// Access spatial API
const spatial = context.spatial;
```

### Creating Your First Spatial Window

```typescript
const page = await context.spatial.createWindow({
  url: 'https://example.com',
  position: { x: 0, y: 0, z: -2.5 },
  size: { width: 1280, height: 720 }
});
```

## Core Concepts

### 3D Coordinate System

The spatial API uses a right-handed 3D coordinate system:

- **X-axis**: Left (-) to Right (+)
- **Y-axis**: Down (-) to Up (+)
- **Z-axis**: Away (-) to Towards (+)

```
        Y (Up)
        |
        |
        |_______ X (Right)
       /
      /
     Z (Forward)
```

**Typical positions:**
- Eye level: `y = 0`
- Comfortable reading distance: `z = -2` to `z = -3`
- Width span: `x = -2` to `x = 2`

### Reality Modes

Three reality blending modes are supported:

1. **Passthrough**: Real world visible with floating windows overlay
   ```typescript
   await context.spatial.setRealityMode('passthrough');
   ```

2. **Immersive**: Full VR with custom environments
   ```typescript
   await context.spatial.setRealityMode('immersive');
   ```

3. **Surround**: Hybrid mode (passthrough below waist, immersive above)
   ```typescript
   await context.spatial.setRealityMode('surround');
   ```

### Layout Strategies

#### Arc Layout (Default)
Windows arranged in a horizontal arc around the user.

```typescript
await context.spatial.arrangeWindows({
  layout: 'arc',
  radius: 3,
  spacing: 0.5
});
```

```
       [Window 2]
      /          \
  [Window 1]    [Window 3]
       \          /
        \  User  /
```

#### Grid Layout
Windows arranged in a 2D grid.

```typescript
await context.spatial.arrangeWindows({
  layout: 'grid',
  spacing: 1.5
});
```

```
[Window 1]  [Window 2]  [Window 3]
[Window 4]  [Window 5]  [Window 6]
```

#### Cascade Layout
Windows stacked with offset.

```typescript
await context.spatial.arrangeWindows({
  layout: 'cascade',
  spacing: 0.3
});
```

```
[Window 1]
  [Window 2]
    [Window 3]
```

#### Circle Layout
Windows arranged in a full circle.

```typescript
await context.spatial.arrangeWindows({
  layout: 'circle',
  radius: 3
});
```

#### Custom Layout
Manually specify positions.

```typescript
await context.spatial.arrangeWindows({
  layout: 'custom',
  positions: [
    { x: -1, y: 0, z: -2 },
    { x: 1, y: 0, z: -2 },
    { x: 0, y: 1, z: -3 }
  ]
});
```

## API Reference

### SpatialAPI

#### `createWindow(options?)`

Create a new spatial window.

```typescript
const page = await context.spatial.createWindow({
  url: 'https://example.com',
  position: { x: 0, y: 0, z: -2.5 },
  size: { width: 1920, height: 1080 }
});
```

#### `closeWindow(page)`

Close a specific window.

```typescript
await context.spatial.closeWindow(page);
```

#### `moveWindow(page, position)`

Move a window to a new position.

```typescript
await context.spatial.moveWindow(page, { x: 1, y: 0.5, z: -3 });
```

#### `resizeWindow(page, size)`

Resize a window.

```typescript
await context.spatial.resizeWindow(page, { width: 1920, height: 1080 });
```

#### `arrangeWindows(options)`

Auto-arrange all windows.

```typescript
await context.spatial.arrangeWindows({
  layout: 'arc',
  radius: 3,
  spacing: 0.5
});
```

#### `setEnvironment(environment)`

Set the VR environment.

```typescript
await context.spatial.setEnvironment({
  name: 'Mountain Sunset',
  sky: '#FF6B35',
  ground: '#2D3142',
  lighting: {
    ambient: 0.5,
    intensity: 1.0
  },
  aiSkybox: 'A cozy mountain cabin at sunset with snow-capped peaks'
});
```

#### `getEnvironment()`

Get current environment.

```typescript
const env = context.spatial.getEnvironment();
console.log(env.name); // 'Mountain Sunset'
```

#### `setRealityMode(mode)`

Set reality blending mode.

```typescript
await context.spatial.setRealityMode('passthrough');
```

#### `getRealityMode()`

Get current reality mode.

```typescript
const mode = context.spatial.getRealityMode();
console.log(mode); // 'passthrough'
```

#### `saveWorkspace(name)`

Save current workspace.

```typescript
await context.spatial.saveWorkspace('my-research-setup');
```

#### `loadWorkspace(name)`

Load saved workspace.

```typescript
await context.spatial.loadWorkspace('my-research-setup');
```

#### `listWorkspaces()`

List all saved workspaces.

```typescript
const workspaces = context.spatial.listWorkspaces();
console.log(workspaces); // ['my-research-setup', 'coding-env', ...]
```

#### `deleteWorkspace(name)`

Delete a workspace.

```typescript
context.spatial.deleteWorkspace('my-research-setup');
```

#### `closeAllWindows()`

Close all spatial windows.

```typescript
await context.spatial.closeAllWindows();
```

### Properties

#### `windows`

Get all spatial windows.

```typescript
const pages = context.spatial.windows;
console.log(`${pages.length} windows open`);
```

#### `windowCount`

Get number of open windows.

```typescript
console.log(context.spatial.windowCount);
```

## Examples

### Multi-Source Research

Gather information from multiple websites simultaneously:

```typescript
const browser = await chromium.launch();
const context = await browser.newContext({
  spatial: {
    enabled: true,
    realityMode: 'immersive'
  }
});

// Create windows for different sources
const wikipedia = await context.spatial.createWindow({
  url: 'https://wikipedia.org'
});

const docs = await context.spatial.createWindow({
  url: 'https://docs.example.com'
});

const github = await context.spatial.createWindow({
  url: 'https://github.com'
});

// Arrange in arc for easy viewing
await context.spatial.arrangeWindows({
  layout: 'arc',
  radius: 3
});

// Work with each window
await wikipedia.fill('input[name="search"]', 'Quantum Computing');
await wikipedia.press('input[name="search"]', 'Enter');

// Save this setup for later
await context.spatial.saveWorkspace('research-quantum');

await context.close();
```

### Dashboard Monitoring

Monitor multiple dashboards in a grid:

```typescript
const context = await browser.newContext({
  spatial: {
    enabled: true,
    maxWindows: 6
  }
});

const dashboards = [
  'https://grafana.example.com',
  'https://kibana.example.com',
  'https://datadog.example.com',
  'https://newrelic.example.com'
];

// Create window for each dashboard
for (const url of dashboards) {
  await context.spatial.createWindow({ url });
}

// Arrange in grid
await context.spatial.arrangeWindows({
  layout: 'grid',
  spacing: 1.5
});

// Set a calm environment
await context.spatial.setEnvironment({
  name: 'Monitoring',
  lighting: {
    ambient: 0.3,
    intensity: 0.8
  }
});
```

### Workspace Management

Save and restore different work contexts:

```typescript
// Morning routine
const context = await browser.newContext({
  spatial: { enabled: true }
});

await context.spatial.createWindow({ url: 'https://mail.google.com' });
await context.spatial.createWindow({ url: 'https://calendar.google.com' });
await context.spatial.createWindow({ url: 'https://slack.com' });
await context.spatial.arrangeWindows({ layout: 'arc' });
await context.spatial.saveWorkspace('morning-routine');

// Later...
await context.spatial.closeAllWindows();
await context.spatial.loadWorkspace('morning-routine');
// All windows restored!
```

### Testing Multi-Window Interactions

Test cross-window functionality:

```typescript
test('cross-window data flow', async ({ browser }) => {
  const context = await browser.newContext({
    spatial: { enabled: true }
  });

  // Create source and destination windows
  const source = await context.spatial.createWindow({
    url: 'https://source.example.com',
    position: { x: -1, y: 0, z: -2 }
  });

  const dest = await context.spatial.createWindow({
    url: 'https://dest.example.com',
    position: { x: 1, y: 0, z: -2 }
  });

  // Interact with both
  await source.fill('#data-input', 'Test Data');
  await source.click('#send-button');

  // Verify in destination
  await dest.waitForSelector('.received-data');
  const data = await dest.textContent('.received-data');
  expect(data).toBe('Test Data');

  await context.close();
});
```

### Immersive Documentation Reading

Read docs with AI-generated environments:

```typescript
const context = await browser.newContext({
  spatial: {
    enabled: true,
    environment: {
      name: 'Reading Room',
      aiSkybox: 'A cozy library with wooden bookshelves and warm lighting'
    },
    realityMode: 'immersive'
  }
});

const docs = await context.spatial.createWindow({
  url: 'https://playwright.dev/docs',
  position: { x: 0, y: 0, z: -2.5 },
  size: { width: 1600, height: 900 }
});

// Read in peace!
```

## Best Practices

### Window Positioning

1. **Comfortable viewing distance**: Keep windows between `z = -2` and `z = -4`
2. **Eye level**: Use `y = 0` for primary content
3. **Field of view**: Don't exceed `x = ±2` for frequently accessed windows
4. **Arc radius**: 2.5-3.5 meters works well for most use cases

### Performance

1. **Limit windows**: Even though 11 windows are supported, 3-5 is often more practical
2. **Close unused windows**: Free up resources with `closeWindow()`
3. **Lazy load**: Create windows only when needed
4. **Use workspaces**: Preload common configurations

### Workspace Organization

1. **Name workspaces clearly**: Use descriptive names like `dev-environment`, `research-mode`
2. **Save frequently**: Persist useful configurations
3. **Clean up**: Delete unused workspaces with `deleteWorkspace()`

### Testing

1. **Test spatial interactions**: Verify window positioning and cross-window behavior
2. **Mock VR environments**: Use spatial mode even without VR hardware
3. **Automate workspace setup**: Use `loadWorkspace()` in before hooks

## Limitations

- Maximum 11 windows (configurable via `maxWindows`)
- VR runtime integration requires additional setup
- Window positions are stored as metadata; actual VR positioning depends on runtime
- AI skybox generation requires external service integration

## Future Enhancements

Planned features for spatial computing:

- Desk portal mode for hybrid VR/physical keyboard use
- Window follow behavior for spatial navigation
- Per-window browser engine selection (Chromium/Firefox/WebKit)
- Fluid Link integration for desktop app streaming
- Voice command support (Flow Typing)
- Hand gesture recognition
- Real-time window collaboration

## Learn More

- [Fluid.so](https://fluid.so) - Inspiration for spatial browser concepts
- [Playwright Documentation](https://playwright.dev)
- [VR Best Practices](https://developer.oculus.com/resources/bp-guide/)
- [Spatial Computing Primer](https://developer.apple.com/visionos/)

---

**FluidOS Spatial Browser**: Infinite Canvas, Intelligently Automated 🌊🤖
