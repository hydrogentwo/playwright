/**
 * Copyright (c) Microsoft Corporation.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { test, expect } from '../config/browserTest';
import type { BrowserContext } from '@playwright/test';

test.describe('Spatial Context', () => {
  test('should enable spatial mode', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true,
        maxWindows: 11
      }
    });

    expect(context.spatial).toBeDefined();
    expect(context.spatial?.windowCount).toBe(0);

    await context.close();
  });

  test('should not have spatial API when disabled', async ({ browser }) => {
    const context = await browser.newContext();
    expect(context.spatial).toBeUndefined();
    await context.close();
  });

  test('should create spatial windows', async ({ browser, server }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    const page1 = await context.spatial!.createWindow({
      url: server.EMPTY_PAGE,
      position: { x: -1, y: 0, z: -2 }
    });

    expect(page1).toBeDefined();
    expect(context.spatial!.windowCount).toBe(1);

    const info = context.spatial!.getWindowInfo(page1);
    expect(info?.position).toEqual({ x: -1, y: 0, z: -2 });

    await context.close();
  });

  test('should respect max windows limit', async ({ browser, server }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true,
        maxWindows: 2
      }
    });

    // Create 2 windows (should succeed)
    await context.spatial!.createWindow();
    await context.spatial!.createWindow();

    expect(context.spatial!.windowCount).toBe(2);

    // Try to create a third window (should fail)
    await expect(context.spatial!.createWindow()).rejects.toThrow(/maximum number of spatial windows/i);

    await context.close();
  });

  test('should move windows to new positions', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    const page = await context.spatial!.createWindow({
      position: { x: 0, y: 0, z: -2 }
    });

    const moved = await context.spatial!.moveWindow(page, { x: 1, y: 0.5, z: -3 });
    expect(moved).toBe(true);

    const info = context.spatial!.getWindowInfo(page);
    expect(info?.position).toEqual({ x: 1, y: 0.5, z: -3 });

    await context.close();
  });

  test('should resize windows', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    const page = await context.spatial!.createWindow({
      size: { width: 1280, height: 720 }
    });

    const resized = await context.spatial!.resizeWindow(page, { width: 1920, height: 1080 });
    expect(resized).toBe(true);

    const info = context.spatial!.getWindowInfo(page);
    expect(info?.size).toEqual({ width: 1920, height: 1080 });

    await context.close();
  });

  test('should arrange windows in arc layout', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    // Create 3 windows
    await context.spatial!.createWindow();
    await context.spatial!.createWindow();
    await context.spatial!.createWindow();

    await context.spatial!.arrangeWindows({ layout: 'arc', radius: 3 });

    expect(context.spatial!.windowCount).toBe(3);

    await context.close();
  });

  test('should arrange windows in grid layout', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    // Create 4 windows
    await context.spatial!.createWindow();
    await context.spatial!.createWindow();
    await context.spatial!.createWindow();
    await context.spatial!.createWindow();

    await context.spatial!.arrangeWindows({ layout: 'grid', spacing: 1.5 });

    expect(context.spatial!.windowCount).toBe(4);

    await context.close();
  });

  test('should set VR environment', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    await context.spatial!.setEnvironment({
      name: 'Mountain Sunset',
      sky: '#FF6B35',
      lighting: {
        ambient: 0.5,
        intensity: 1.0
      }
    });

    const env = context.spatial!.getEnvironment();
    expect(env?.name).toBe('Mountain Sunset');
    expect(env?.sky).toBe('#FF6B35');

    await context.close();
  });

  test('should change reality mode', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true,
        realityMode: 'immersive'
      }
    });

    expect(context.spatial!.getRealityMode()).toBe('immersive');

    await context.spatial!.setRealityMode('passthrough');
    expect(context.spatial!.getRealityMode()).toBe('passthrough');

    await context.spatial!.setRealityMode('surround');
    expect(context.spatial!.getRealityMode()).toBe('surround');

    await context.close();
  });

  test('should save and load workspaces', async ({ browser, server }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    // Create a workspace
    await context.spatial!.createWindow({
      url: server.EMPTY_PAGE,
      position: { x: -1, y: 0, z: -2 }
    });
    await context.spatial!.createWindow({
      url: server.EMPTY_PAGE,
      position: { x: 1, y: 0, z: -2 }
    });

    await context.spatial!.setEnvironment({
      name: 'Test Environment'
    });

    // Save workspace
    await context.spatial!.saveWorkspace('test-workspace');

    // Verify it's saved
    const workspaces = context.spatial!.listWorkspaces();
    expect(workspaces).toContain('test-workspace');

    // Close all windows
    await context.spatial!.closeAllWindows();
    expect(context.spatial!.windowCount).toBe(0);

    // Load workspace
    await context.spatial!.loadWorkspace('test-workspace');
    expect(context.spatial!.windowCount).toBe(2);

    const env = context.spatial!.getEnvironment();
    expect(env?.name).toBe('Test Environment');

    // Cleanup
    context.spatial!.deleteWorkspace('test-workspace');

    await context.close();
  });

  test('should close individual windows', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    const page1 = await context.spatial!.createWindow();
    const page2 = await context.spatial!.createWindow();

    expect(context.spatial!.windowCount).toBe(2);

    const closed = await context.spatial!.closeWindow(page1);
    expect(closed).toBe(true);
    expect(context.spatial!.windowCount).toBe(1);

    await context.close();
  });

  test('should close all windows', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    await context.spatial!.createWindow();
    await context.spatial!.createWindow();
    await context.spatial!.createWindow();

    expect(context.spatial!.windowCount).toBe(3);

    await context.spatial!.closeAllWindows();
    expect(context.spatial!.windowCount).toBe(0);

    await context.close();
  });

  test('should get all windows', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    await context.spatial!.createWindow();
    await context.spatial!.createWindow();

    const windows = context.spatial!.windows;
    expect(windows.length).toBe(2);

    await context.close();
  });

  test('should support custom window layout', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true
      }
    });

    await context.spatial!.createWindow();
    await context.spatial!.createWindow();

    await context.spatial!.arrangeWindows({
      layout: 'custom',
      positions: [
        { x: -2, y: 1, z: -3 },
        { x: 2, y: 1, z: -3 }
      ]
    });

    expect(context.spatial!.windowCount).toBe(2);

    await context.close();
  });

  test('should initialize with environment and reality mode', async ({ browser }) => {
    const context = await browser.newContext({
      spatial: {
        enabled: true,
        environment: {
          name: 'Cosmic Space',
          aiSkybox: 'A vast cosmic space with distant galaxies'
        },
        realityMode: 'surround'
      }
    });

    const env = context.spatial!.getEnvironment();
    expect(env?.name).toBe('Cosmic Space');
    expect(env?.aiSkybox).toContain('cosmic');

    expect(context.spatial!.getRealityMode()).toBe('surround');

    await context.close();
  });
});
