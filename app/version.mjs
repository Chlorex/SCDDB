import info from './package.json' with {type:'json'};
export const version=info.version;
export const windowsVersion=version.split(/[-+]/)[0].split('.').concat(['0','0','0','0']).slice(0,4).join('.');
