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

/**
 * Spatial computing types for FluidOS-style browser automation
 * Based on Fluid.so's multi-window VR/MR workspace paradigm
 */

export type RealityMode = 'passthrough' | 'immersive' | 'surround';

export type WindowLayout = 'arc' | 'grid' | 'cascade' | 'circle' | 'custom';

export type BrowserEngine = 'chromium' | 'firefox' | 'webkit';

export interface SpatialPosition {
  x: number;
  y: number;
  z: number;
}

export interface WindowSize {
  width: number;
  height: number;
}

export interface SpatialWindowConfig {
  /** Optional ID for the window */
  id?: string;
  /** URL to navigate to */
  url?: string;
  /** 3D position in space */
  position?: SpatialPosition;
  /** Window dimensions */
  size?: WindowSize;
  /** Browser engine to use (per-window engine selection) */
  engine?: BrowserEngine;
  /** Custom metadata */
  metadata?: Record<string, any>;
}

export interface SpatialEnvironment {
  /** Environment name or description */
  name: string;
  /** Sky color or texture */
  sky?: string;
  /** Ground color or texture */
  ground?: string;
  /** Lighting settings */
  lighting?: {
    ambient?: number;
    intensity?: number;
  };
  /** AI-generated skybox prompt */
  aiSkybox?: string;
}

export interface DeskPortalConfig {
  /** Enable desk portal */
  enabled: boolean;
  /** Position of the desk portal */
  position?: SpatialPosition;
  /** Size of the desk view */
  size?: WindowSize;
}

export interface WorkspaceConfig {
  /** Workspace name */
  name: string;
  /** VR environment settings */
  environment?: SpatialEnvironment;
  /** Reality blending mode */
  realityMode?: RealityMode;
  /** Desk portal configuration */
  deskPortal?: DeskPortalConfig;
  /** Window configurations */
  windows: SpatialWindowConfig[];
  /** Creation timestamp */
  createdAt?: number;
  /** Last modified timestamp */
  modifiedAt?: number;
}

export interface SpatialContextOptions {
  /** Enable spatial computing mode */
  enabled: boolean;
  /** Maximum concurrent windows (default: 11, matching Fluid.so) */
  maxWindows?: number;
  /** Initial VR environment */
  environment?: SpatialEnvironment;
  /** Initial reality blending mode */
  realityMode?: RealityMode;
  /** Desk portal configuration */
  deskPortal?: DeskPortalConfig;
  /** Default window layout strategy */
  defaultLayout?: WindowLayout;
  /** Whether windows follow user movement */
  windowFollow?: boolean;
}

export interface ArrangeWindowsOptions {
  /** Layout strategy */
  layout: WindowLayout;
  /** Custom positions for 'custom' layout */
  positions?: SpatialPosition[];
  /** Spacing between windows */
  spacing?: number;
  /** Radius for circular/arc layouts */
  radius?: number;
}
