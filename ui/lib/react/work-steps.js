'use client';
// Made by ui/react.mjs from instruments/work-steps.json and instruments/work-steps.html. Do not edit.
import { fill } from '../instruments/work-steps.js';
import { element } from './part.js';

export const WorkSteps = /* @__PURE__ */ element('WorkSteps', 'div', { 'data-part': 'work-steps', 'data-el': 'work-steps' }, { fill });
export const WorkStepsFold = /* @__PURE__ */ element('WorkStepsFold', 'details', { 'data-part': 'disclosure', 'data-el': 'fold' });
export const WorkStepsHead = /* @__PURE__ */ element('WorkStepsHead', 'summary', { 'data-el': 'head' });
export const WorkStepsSteps = /* @__PURE__ */ element('WorkStepsSteps', 'ol', { 'data-el': 'steps' });
export const WorkStepsNow = /* @__PURE__ */ element('WorkStepsNow', 'p', { 'data-el': 'now' });
export const WorkStepsStop = /* @__PURE__ */ element('WorkStepsStop', 'button', { type: 'button', 'data-el': 'stop' });
export const WorkStepsTold = /* @__PURE__ */ element('WorkStepsTold', 'p', { 'data-el': 'told' });
export const WorkStepsAnswer = /* @__PURE__ */ element('WorkStepsAnswer', 'div', { 'data-el': 'answer' });
export const WorkStepsData = /* @__PURE__ */ element('WorkStepsData', 'script', { type: 'application/json', 'data-el': 'data' });
