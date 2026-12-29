// Made by ui/types.mjs from instruments/scenes.json. Do not edit.
import type {} from '../core.js';
export type SceneFrame = { name: string, colours: number[][] };
export type SceneDrawn = { w: number, h: number, c: number[][] };
export type SceneShow = { run(shown: boolean, live?: boolean): void, draw(now?: number): void, cut(): void, stats: { frames: number, ms: number, times: number[] }, failed: Set<string> };
export type ScenesLook = (g: CanvasRenderingContext2D, frame: SceneDrawn & { level: number }, ink: (colour: number[]) => string) => void;
declare module '../core.js' {
  interface Parts { 'scenes': { element: HTMLCanvasElement } }
}
/** scenes(canvas, how): how: { stage, read, drawings, under, fade, failed, scale, fps, box }. stage: the engine `stage` of the toolkit, which the app gives. read(): a new object for each frame, { name, colours, and what the drawings need }; colours are lists of numbers. drawings: { name: (g, frame) => … }. under: drawings that lie under each scene. fade: seconds from the old colours to the new, 2.5. failed(name, error): told one time. It gives back { run, draw, cut, stats, failed }, or null where there is no canvas to draw on */
export declare const scenes: <F extends SceneFrame>(canvas: HTMLCanvasElement, how: { stage: Function, read: () => F, drawings: Record<string, (g: CanvasRenderingContext2D, frame: F & SceneDrawn) => void>, under?: ((g: CanvasRenderingContext2D, frame: F & SceneDrawn) => void)[], fade?: number, failed?: (name: string, error: unknown) => void, scale?: number, fps?: number, box?: () => [number, number] }) => SceneShow | null;
export {};
