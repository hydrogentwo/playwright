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

import type { Page } from '../page';
import type { BrowserContext } from '../browserContext';
import type * as types from './spatialTypes';
import fs from 'fs';
import path from 'path';
import os from 'os';

export interface SpatialWindow {
  id: string;
  page: Page;
  position: types.SpatialPosition;
  size: types.WindowSize;
  metadata?: Record<string, any>;
}

/**
 * SpatialManager handles multi-window workspace management
 * inspired by Fluid.so's infinite canvas paradigm
 */
export class SpatialManager {
  private _context: BrowserContext;
  private _windows = new Map<string, SpatialWindow>();
  private _options: types.SpatialContextOptions;
  private _currentEnvironment: types.SpatialEnvironment | null = null;
  private _currentRealityMode: types.RealityMode = 'immersive';
  private _workspacesDir: string;
  private _nextWindowId = 1;

  constructor(context: BrowserContext, options: types.SpatialContextOptions) {
    this._context = context;
    this._options = {
      maxWindows: 11, // Fluid.so supports up to 11 windows
      defaultLayout: 'arc',
      windowFollow: true,
      ...options
    };

    if (options.environment)
      this._currentEnvironment = options.environment;

    if (options.realityMode)
      this._currentRealityMode = options.realityMode;

    // Setup workspaces directory
    this._workspacesDir = path.join(os.homedir(), '.playwright', 'spatial-workspaces');
    this._ensureWorkspacesDir();
  }

  private _ensureWorkspacesDir() {
    if (!fs.existsSync(this._workspacesDir))
      fs.mkdirSync(this._workspacesDir, { recursive: true });
  }

  /**
   * Create a new spatial window with position and size
   */
  async createWindow(config: types.SpatialWindowConfig = {}): Promise<SpatialWindow> {
    if (this._windows.size >= this._options.maxWindows!)
      throw new Error(`Maximum number of spatial windows (${this._options.maxWindows}) reached`);

    const id = config.id || `window-${this._nextWindowId++}`;

    // Default position: arrange in arc
    const position = config.position || this._calculateNextPosition();
    const size = config.size || { width: 1280, height: 720 };

    // Create the page
    const page = await this._context.newPage();

    // Navigate if URL provided
    if (config.url)
      await page.goto(config.url);

    const spatialWindow: SpatialWindow = {
      id,
      page,
      position,
      size,
      metadata: config.metadata
    };

    this._windows.set(id, spatialWindow);
    return spatialWindow;
  }

  /**
   * Close a spatial window
   */
  async closeWindow(windowId: string): Promise<boolean> {
    const window = this._windows.get(windowId);
    if (!window)
      return false;

    await window.page.close();
    this._windows.delete(windowId);
    return true;
  }

  /**
   * Get a spatial window by ID
   */
  getWindow(windowId: string): SpatialWindow | undefined {
    return this._windows.get(windowId);
  }

  /**
   * Get all spatial windows
   */
  getAllWindows(): SpatialWindow[] {
    return Array.from(this._windows.values());
  }

  /**
   * Move window to new 3D position
   */
  async moveWindow(windowId: string, position: types.SpatialPosition): Promise<boolean> {
    const window = this._windows.get(windowId);
    if (!window)
      return false;

    window.position = position;
    // In a real implementation, this would communicate with VR runtime
    return true;
  }

  /**
   * Resize a window
   */
  async resizeWindow(windowId: string, size: types.WindowSize): Promise<boolean> {
    const window = this._windows.get(windowId);
    if (!window)
      return false;

    window.size = size;
    await window.page.setViewportSize(size);
    return true;
  }

  /**
   * Auto-arrange windows using various layout strategies
   */
  async arrangeWindows(options: types.ArrangeWindowsOptions): Promise<void> {
    const windows = this.getAllWindows();
    if (windows.length === 0)
      return;

    const positions = this._calculateLayout(windows.length, options);

    for (let i = 0; i < windows.length; i++) {
      const window = windows[i];
      if (positions[i])
        await this.moveWindow(window.id, positions[i]);
    }
  }

  /**
   * Calculate positions based on layout strategy
   */
  private _calculateLayout(count: number, options: types.ArrangeWindowsOptions): types.SpatialPosition[] {
    switch (options.layout) {
      case 'arc':
        return this._calculateArcLayout(count, options.radius || 3, options.spacing || 0.5);
      case 'grid':
        return this._calculateGridLayout(count, options.spacing || 1);
      case 'cascade':
        return this._calculateCascadeLayout(count, options.spacing || 0.3);
      case 'circle':
        return this._calculateCircleLayout(count, options.radius || 3);
      case 'custom':
        return options.positions || [];
      default:
        return this._calculateArcLayout(count, options.radius || 3, options.spacing || 0.5);
    }
  }

  /**
   * Arc layout - windows arranged in a horizontal arc (Fluid.so default)
   */
  private _calculateArcLayout(count: number, radius: number, spacing: number): types.SpatialPosition[] {
    const positions: types.SpatialPosition[] = [];
    const angleSpan = Math.min(Math.PI, count * spacing / radius); // Max 180 degrees
    const startAngle = -angleSpan / 2;

    for (let i = 0; i < count; i++) {
      const angle = startAngle + (angleSpan / Math.max(count - 1, 1)) * i;
      positions.push({
        x: Math.sin(angle) * radius,
        y: 0, // Eye level
        z: -Math.cos(angle) * radius
      });
    }

    return positions;
  }

  /**
   * Grid layout - windows arranged in a 3D grid
   */
  private _calculateGridLayout(count: number, spacing: number): types.SpatialPosition[] {
    const positions: types.SpatialPosition[] = [];
    const cols = Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / cols);

    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      positions.push({
        x: (col - (cols - 1) / 2) * spacing,
        y: ((rows - 1) / 2 - row) * spacing * 0.7, // Vertical spacing smaller
        z: -2.5
      });
    }

    return positions;
  }

  /**
   * Cascade layout - windows stacked with offset
   */
  private _calculateCascadeLayout(count: number, spacing: number): types.SpatialPosition[] {
    const positions: types.SpatialPosition[] = [];

    for (let i = 0; i < count; i++) {
      positions.push({
        x: i * spacing,
        y: -i * spacing * 0.5,
        z: -2 - i * spacing * 0.5
      });
    }

    return positions;
  }

  /**
   * Circle layout - windows arranged in a full circle around user
   */
  private _calculateCircleLayout(count: number, radius: number): types.SpatialPosition[] {
    const positions: types.SpatialPosition[] = [];
    const angleStep = (2 * Math.PI) / count;

    for (let i = 0; i < count; i++) {
      const angle = i * angleStep;
      positions.push({
        x: Math.sin(angle) * radius,
        y: 0,
        z: -Math.cos(angle) * radius
      });
    }

    return positions;
  }

  /**
   * Calculate next window position using default layout
   */
  private _calculateNextPosition(): types.SpatialPosition {
    const count = this._windows.size;
    const positions = this._calculateArcLayout(count + 1, 3, 0.5);
    return positions[count] || { x: 0, y: 0, z: -2.5 };
  }

  /**
   * Set VR environment
   */
  async setEnvironment(environment: types.SpatialEnvironment): Promise<void> {
    this._currentEnvironment = environment;
    // In a real implementation, this would communicate with VR runtime
    // to load skybox, lighting, etc.
  }

  /**
   * Get current environment
   */
  getEnvironment(): types.SpatialEnvironment | null {
    return this._currentEnvironment;
  }

  /**
   * Set reality blending mode
   */
  async setRealityMode(mode: types.RealityMode): Promise<void> {
    this._currentRealityMode = mode;
    // In a real implementation, this would communicate with VR runtime
    // to enable passthrough, adjust blend levels, etc.
  }

  /**
   * Get current reality mode
   */
  getRealityMode(): types.RealityMode {
    return this._currentRealityMode;
  }

  /**
   * Save current workspace configuration
   */
  async saveWorkspace(name: string): Promise<void> {
    const windows = this.getAllWindows();

    const workspace: types.WorkspaceConfig = {
      name,
      environment: this._currentEnvironment || undefined,
      realityMode: this._currentRealityMode,
      windows: windows.map(w => ({
        id: w.id,
        url: w.page.url(),
        position: w.position,
        size: w.size,
        metadata: w.metadata
      })),
      createdAt: Date.now(),
      modifiedAt: Date.now()
    };

    const filePath = path.join(this._workspacesDir, `${name}.json`);
    fs.writeFileSync(filePath, JSON.stringify(workspace, null, 2));
  }

  /**
   * Load workspace configuration
   */
  async loadWorkspace(name: string): Promise<void> {
    const filePath = path.join(this._workspacesDir, `${name}.json`);

    if (!fs.existsSync(filePath))
      throw new Error(`Workspace "${name}" not found`);

    const workspace: types.WorkspaceConfig = JSON.parse(
      fs.readFileSync(filePath, 'utf-8')
    );

    // Close all existing windows
    const currentWindows = this.getAllWindows();
    for (const window of currentWindows)
      await this.closeWindow(window.id);

    // Set environment and reality mode
    if (workspace.environment)
      await this.setEnvironment(workspace.environment);

    if (workspace.realityMode)
      await this.setRealityMode(workspace.realityMode);

    // Create windows
    for (const windowConfig of workspace.windows)
      await this.createWindow(windowConfig);
  }

  /**
   * List all saved workspaces
   */
  listWorkspaces(): string[] {
    if (!fs.existsSync(this._workspacesDir))
      return [];

    return fs.readdirSync(this._workspacesDir)
      .filter(file => file.endsWith('.json'))
      .map(file => file.replace('.json', ''));
  }

  /**
   * Delete a saved workspace
   */
  deleteWorkspace(name: string): boolean {
    const filePath = path.join(this._workspacesDir, `${name}.json`);

    if (!fs.existsSync(filePath))
      return false;

    fs.unlinkSync(filePath);
    return true;
  }

  /**
   * Close all windows and cleanup
   */
  async dispose(): Promise<void> {
    const windows = this.getAllWindows();
    for (const window of windows)
      await this.closeWindow(window.id);
  }
}
