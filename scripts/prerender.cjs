const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist');const context={window:{}};vm.createContext(context);
for(const name of ['data.js','minimal.js','alien-sprites.js','assets/omnitrix/hero-watch.js','assets/omnitrix/hero-watch-3d.js','assets/omnitrix/achievement-dial.js','assets/omnitrix/tools-learning.js','assets/omnitrix/mission-carousel.js','pokemon.js'])vm.runInContext(fs.readFileSync(path.join(out,name),'utf8'),context);
const template=fs.readFileSync(path.join(__dirname,'index.template.html'),'utf8');
const app=fs.readFileSync(path.join(out,'app.js'),'utf8');const home=app.match(/function home\(\)\{return `([\s\S]*?)`\}/)[1];
const note=context.window.PORTFOLIO.sampleContent ? '<aside class="reference-note">Recreation preview · Reference projects and experience are sample content · Personal details pending</aside>' : '';
for(const [route,html] of [['',home],['minimal',context.window.renderMinimal()+note],['pokemon',context.window.renderPokemon()+note]]){
 const destination=path.join(out,route,'index.html');fs.mkdirSync(path.dirname(destination),{recursive:true});
 const title=route==='pokemon'?'Aryan Kumar | Omnitrix Portfolio':route==='minimal'?'Aryan Kumar | Python, Full-Stack & Applied AI':'Aryan Kumar | NIT Agartala · Software Portfolio';
 fs.writeFileSync(destination,template.replace('<div id="app"></div>',`<div id="app">${html}</div>`).replace(/<title>.*?<\/title>/,`<title>${title}</title>`).replace(/<noscript>[\s\S]*?<\/noscript>/,'<noscript><p class="reference-note">Interactive controls require JavaScript. Portfolio content is available below.</p></noscript>'));
}
console.log('Pre-rendered all three portfolio routes.');
