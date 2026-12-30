'use client';
// Made by ui/react.mjs from parts/side-panel.json and parts/side-panel.html. Do not edit.
import { show, hide } from '../side-panel.js';
import { element, shows } from './part.js';

export const SidePanel = /* @__PURE__ */ element('SidePanel', 'dialog', { 'data-part': 'side-panel', 'data-el': 'side-panel' }, { shown: shows(show, hide) });
export const SidePanelFrame = /* @__PURE__ */ element('SidePanelFrame', 'div', { 'data-el': 'frame' });
export const SidePanelPage = /* @__PURE__ */ element('SidePanelPage', 'div', { 'data-el': 'page' });
export const SidePanelHead = /* @__PURE__ */ element('SidePanelHead', 'div', { 'data-el': 'head' });
export const SidePanelHeading = /* @__PURE__ */ element('SidePanelHeading', 'h2', { 'data-el': 'heading' });
export const SidePanelBody = /* @__PURE__ */ element('SidePanelBody', 'div', { 'data-el': 'body' });
export const SidePanelText = /* @__PURE__ */ element('SidePanelText', 'p', { 'data-el': 'text' });
export const SidePanelFoot = /* @__PURE__ */ element('SidePanelFoot', 'div', { 'data-el': 'foot' });
export const SidePanelClose = /* @__PURE__ */ element('SidePanelClose', 'button', { type: 'button', 'data-el': 'close' });
export const SidePanelAct = /* @__PURE__ */ element('SidePanelAct', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'act' });
