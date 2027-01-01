import { Config } from '@remotion/cli/config';
// No licenseKey is set: in 4.0.x the render then sends no usage event (@remotion/cli render flow).
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
