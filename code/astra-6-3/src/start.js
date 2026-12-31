// Check on the actual canvas before constructing geometry, using the
// same context attributes as the renderer. The build inlines the import.
const canvas=document.querySelector('canvas')
const gl=canvas.getContext('webgl2',{alpha:true,depth:false,antialias:false,powerPreference:'high-performance'})
if(gl)import('./vaire.js')
else document.querySelector('#notice').textContent='Open this file in a browser with WebGL 2 and hardware acceleration enabled.'
