"use client";

import { useSyncExternalStore } from "react";
import {
  SERVER_WORLD_STATE,
  getWorldState,
  subscribeWorld,
  type WorldState,
} from "./world-mode";

/**
 * Subscribe to the live renderer state (mode / preference / probe).
 *
 * The server snapshot is always the CSS world, so the markup React hydrates is
 * exactly the markup the server sent; the probe then upgrades the snapshot and
 * the three.js scene mounts on the client.
 */
export function useWorld(): WorldState {
  return useSyncExternalStore(subscribeWorld, getWorldState, () => SERVER_WORLD_STATE);
}
