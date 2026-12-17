// A small ink landscape. Midpoint subdivision gives the ridges uneven contours.
// The seed is fixed so the scene stays the same on reload and in either palette.
(() => {
  let seed = 370;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const r = x => Math.round(x * 10) / 10;
  const path = (d, opacity = 1) => '<path opacity="' + r(opacity * 100)/100 + '" d="' + d + '"/>';
  const sketch = (d, opacity, width) =>
    '<path fill="none" stroke="currentColor" stroke-width="' + width + '" opacity="' + opacity + '" d="' + d + '"/>';

  let art = `<defs>
    <linearGradient id="edge"><stop stop-color="white" stop-opacity="0"/><stop offset=".08" stop-color="white" stop-opacity=".95"/><stop offset=".2" stop-color="white"/><stop offset=".8" stop-color="white"/><stop offset=".92" stop-color="white" stop-opacity=".95"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".08 .61" numOctaves="2" seed="7" result="texture"/><feDisplacementMap in="SourceGraphic" in2="texture" scale="28" xChannelSelector="R" yChannelSelector="G"/></filter>
    <mask id="vignette"><rect x="15" y="-30" width="570" height="260" fill="url(#edge)" filter="url(#grain)"/></mask>
    <linearGradient id="mist" x2="0" y2="1"><stop stop-color="white"/><stop offset=".7" stop-color="white" stop-opacity=".8"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
    <mask id="valley"><rect width="600" y="32" height="114" fill="url(#mist)"/></mask>
  </defs>
  <g mask="url(#vignette)">
    <circle cx="397" cy="50" r="24.5" fill="#ed6344"/>`;

  function rough(points, scale) {
    const line = [points[0]];
    function split(a, b) {
      const span = b[0] - a[0];
      if (span <= 1) return line.push(b);
      const midpoint = [(a[0]+b[0])/2, (a[1]+b[1])/2 + (random()-.5)*scale*Math.pow(span, .7)];
      split(a, midpoint);
      split(midpoint, b);
    }
    points.slice(1).forEach((b, i) => split(points[i], b));
    return line;
  }
  function hills(points, shade, scale, snow = false) {
    const line = rough(points, scale);
    const horizon = 'M' + line.map(([x,y]) => r(x)+','+r(y)).join(' ') + 'V148H0Z';
    art += path(horizon, shade);
    if (!snow) return;
    let shadows = '', cracks = '';
    for (let i = 1; i < line.length; i++) {
      const [x,y] = line[i];
      const slope = y-line[i-1][1];
      const length = (140-y)*(.16 + random()*.62);
      const k = -length*(.25+random()*.75);
      if (slope < 0) {
        shadows += 'M'+r(x)+','+r(y)+'l'+r(k*.33)+','+r(length*.25)+' '+r(k*.68)+','+r(length*.75)+' '+r(-k-1.3)+','+r(-length-slope)+'Z';
      }
      if (random()<.65) cracks += 'M'+r(x)+','+r(y)+'l'+r(k*.42)+','+r(length*.42);
    }
    art += path(shadows, .24) + sketch(cracks,.34,.48);
  }

  art += '<g mask="url(#valley)">';
  hills([[0,75],[90,63],[160,75],[269,60],[353,88],[424,81],[470,52],[512,66],[550,55],[600,80]],.12,.75);
  hills([[0,86],[75,77],[130,82],[184,60],[204,70],[250,35],[264,49],[270,44],[313,87],[354,93],[408,88],[435,102],[497,68],[538,77],[600,69]],.145,1,true);
  hills([[0,75],[58,60],[83,68],[108,74],[165,39],[188,66],[205,61],[260,95],[321,109],[377,104],[415,115],[466,95],[502,90],[579,65],[600,60]],.28,.76,true);
  hills([[0,67],[103,92],[151,85],[234,118],[334,129],[430,116],[500,90],[570,82],[600,72]],.45,.45);
  art += '</g>';

  function pine(x, base, height) {
    let d = 'M'+ r(x) +','+ r(base-height);
    const side = [];
    for (let i=1; i<=12; i++) {
      const dx = i*height*(.007+random()*.006);
      const y = r(base-height*(1-i*.075));
      d += 'L'+r(x-dx)+','+y+' '+r(x-dx*.52)+','+r(y-height*.016);
      side.unshift('L'+r(x+dx)+','+y+' '+r(x+dx*.46)+','+r(y-height*.059));
    }
    return d + 'L'+r(x)+','+r(base)+' '+side.join('')+'Z';
  }
  function shore(points, base, opacity, size) {
    const line = rough(points,.26);
    let d = 'M'+line.map(([x,y]) => r(x)+','+r(y)).join(' ')+'V'+base+'H'+points[0][0]+'Z';
    for (const [x,y] of line) {
      const h = (base-y)*size*(.1+random()**3);
      if (h>1) d += pine(x, y+1, h);
    }
    art += path(d,opacity);
    let ripple = '';
    for (let i=0;i<180;i++) {
      const [x,y] = line[Math.floor(random()*line.length)];
      const depth = random()**2 * (base-y) * .64;
      ripple += 'M'+r(x-7)+','+r(base+depth)+'h'+r(3+random()*19);
    }
    art += sketch(ripple,opacity*.72,.55);
  }
  shore([[0,100],[86,109],[170,116],[223,130],[324,140]],140,.44,.32);
  shore([[350,144],[410,132],[448,127],[499,111],[560,109],[600,100]],144,.57,.42);
  shore([[0,103],[48,108],[89,125],[116,128],[158,142],[251,151]],151,.79,.62);
  shore([[443,151],[484,144],[540,127],[590,109],[600,110]],151,.82,.89);
  shore([[0,144],[43,147],[67,137],[97,147],[151,159]],159,.96,1.05);
  for (const [x,y,h] of [[32,153,35],[50,151,69],[57,151,36],[69,149,60],[79,147,35],[97,151,44],[106,154,27],[127,157,23],[530,149,42],[560,151,55]]) {
    art += path(pine(x,y,h),.9);
  }
  let water = '';
  for (let i=0;i<235;i++) {
    const y = 141+random()**1.7*58;
    const x = 300+(random()-.5)*(575-(y-141)*5.5);
    water += 'M'+r(x-8)+','+r(y)+'h'+r(2+random()*29);
  }
  art += sketch(water,.37,.45);
  art += path('M334 162h23l-4 2.2h-15ZM346 160.5v-20l-10 20Zm1 0h7l-7-15Z',.87);
  art += sketch('M336 166h17m-11 2h7m-11 2h12',.48,.7);
  for (const [x,y,s] of [[308,43,.85],[324,33,1.25],[343,36,.65],[359,21,.75],[340,16,.54]]) {
    art += '<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M-6-2Q-2-2 0 .6Q2-3 6-3Q2-1.8 0 2.2Q-2-.6-6-2Z')+'</g>';
  }
  document.getElementById('mountains').innerHTML = art + '</g>';
})();

