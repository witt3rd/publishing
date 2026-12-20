import {build} from 'esbuild';
import {bundle} from '../shared/bundle.mjs';
await bundle(build, 'Inside a Machine');
