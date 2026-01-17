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

import type { BrowserContext } from '../browserContext';
import type { Page } from '../page';
import { SpatialManager, type SpatialWindow } from './spatialManager';
import type * as types from './spatialTypes';

/**
 * SpatialContext provides the public API for spatial browser features
 * Inspired by Fluid.so's multi-window VR/MR workspace
 */
export class SpatialContext {
  private _manager: SpatialManager;
  private _context: BrowserContext;

  constructor(context: BrowserContext, options: types.SpatialContextOptions) {
    this._context = context;
    this._manager = new SpatialManager(context, options);
  }

  /**
   * Create a new spatial window at the specified position
   * @example
   * ```ts
   * const window = await context.spatial.createWindow({
   *   url: 'https://example.com',
   *   position: { x: -1, y: 0, z: -2 },
   *   size: { width: 1280, height: 720 }
   * });
   * ```
   */
  async createWindow(config?: types.SpatialWindowConfig): Promise<Page> {
    const spatialWindow = await this._manager.createWindow(config);
    return spatialWindow.page;
  }

  /**
   * Close a spatial window by page reference
   */
  async closeWindow(page: Page): Promise<boolean> {
    const windows = this._manager.getAllWindows();
    const window = windows.find(w => w.page === page);
    if (!window)
      return false;

    return await this._manager.closeWindow(window.id);
  }

  /**
   * Get all spatial windows
   */
  get windows(): Page[] {
    return this._manager.getAllWindows().map(w => w.page);
  }

  /**
   * Get the number of open spatial windows
   */
  get windowCount(): number {
    return this._manager.getAllWindows().length;
  }

  /**
   * Get spatial information for a page
   */
  getWindowInfo(page: Page): { position: types.SpatialPosition; size: types.WindowSize } | null {
    const windows = this._manager.getAllWindows();
    const window = windows.find(w => w.page === page);
    if (!window)
      return null;

    return {
      position: window.position,
      size: window.size
    };
  }

  /**
   * Move a window to a new 3D position
   * @example
   * ```ts
   * await context.spatial.moveWindow(page, { x: 1, y: 0.5, z: -3 });
   * ```
   */
  async moveWindow(page: Page, position: types.SpatialPosition): Promise<boolean> {
    const windows = this._manager.getAllWindows();
    const window = windows.find(w => w.page === page);
    if (!window)
      return false;

    return await this._manager.moveWindow(window.id, position);
  }

  /**
   * Resize a window
   * @example
   * ```ts
   * await context.spatial.resizeWindow(page, { width: 1920, height: 1080 });
   * ```
   */
  async resizeWindow(page: Page, size: types.WindowSize): Promise<boolean> {
    const windows = this._manager.getAllWindows();
    const window = windows.find(w => w.page === page);
    if (!window)
      return false;

    return await this._manager.resizeWindow(window.id, size);
  }

  /**
   * Auto-arrange all windows using a layout strategy
   * @example
   * ```ts
   * // Arrange in an arc
   * await context.spatial.arrangeWindows({ layout: 'arc', radius: 3 });
   *
   * // Arrange in a grid
   * await context.spatial.arrangeWindows({ layout: 'grid', spacing: 1.5 });
   * ```
   */
  async arrangeWindows(options: types.ArrangeWindowsOptions): Promise<void> {
    return await this._manager.arrangeWindows(options);
  }

  /**
   * Set the VR environment
   * @example
   * ```ts
   * await context.spatial.setEnvironment({
   *   name: 'Mountain Sunset',
   *   aiSkybox: 'A cozy mountain cabin at sunset with snow-capped peaks'
   * });
   * ```
   */
  async setEnvironment(environment: types.SpatialEnvironment): Promise<void> {
    return await this._manager.setEnvironment(environment);
  }

  /**
   * Get the current VR environment
   */
  getEnvironment(): types.SpatialEnvironment | null {
    return this._manager.getEnvironment();
  }

  /**
   * Set reality blending mode
   * @example
   * ```ts
   * // Enable passthrough to see real world
   * await context.spatial.setRealityMode('passthrough');
   *
   * // Full immersion
   * await context.spatial.setRealityMode('immersive');
   *
   * // Hybrid: passthrough below, immersive above
   * await context.spatial.setRealityMode('surround');
   * ```
   */
  async setRealityMode(mode: types.RealityMode): Promise<void> {
    return await this._manager.setRealityMode(mode);
  }

  /**
   * Get current reality blending mode
   */
  getRealityMode(): types.RealityMode {
    return this._manager.getRealityMode();
  }

  /**
   * Save the current workspace (all windows, positions, environment)
   * @example
   * ```ts
   * await context.spatial.saveWorkspace('my-research-setup');
   * ```
   */
  async saveWorkspace(name: string): Promise<void> {
    return await this._manager.saveWorkspace(name);
  }

  /**
   * Load a previously saved workspace
   * @example
   * ```ts
   * await context.spatial.loadWorkspace('my-research-setup');
   * ```
   */
  async loadWorkspace(name: string): Promise<void> {
    return await this._manager.loadWorkspace(name);
  }

  /**
   * List all saved workspaces
   * @returns Array of workspace names
   */
  listWorkspaces(): string[] {
    return this._manager.listWorkspaces();
  }

  /**
   * Delete a saved workspace
   */
  deleteWorkspace(name: string): boolean {
    return this._manager.deleteWorkspace(name);
  }

  /**
   * Close all spatial windows
   */
  async closeAllWindows(): Promise<void> {
    const windows = this._manager.getAllWindows();
    for (const window of windows)
      await this._manager.closeWindow(window.id);
  }

  /**
   * Internal cleanup
   */
  async _dispose(): Promise<void> {
    return await this._manager.dispose();
  }
}
