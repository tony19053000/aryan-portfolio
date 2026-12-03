(() => {
  'use strict';

  // Head silhouettes traced from the project's Classic and Battle Ready character sheets.
  // Portraits should face right. Mirror left-facing source artwork when refining each alien.
  // Each portrait has a base, dark markings, light features, and a few contour lines.
  const portraits = [
    {
      name: 'Four Arms',
      base: 'M8 47Q13 40 17 23Q20 6 32 5Q44 3 51 11L58 25L56 31L56 42Q59 51 56 54Q49 61 32 59Q17 59 8 51Z',
      markings: 'M32 5Q44 4 49 13Q54 22 52 30L51 39L45 39L45 27Q43 13 32 5ZM45 45L52 45L53 57L43 59ZM29 22Q35 21 42 30Q34 32 29 22ZM32 33Q37 31 41 38Q35 40 32 33ZM53 29Q53 23 58 23L56 29ZM52 37Q52 32 56 31L55 36Z',
      lights: 'M32 24Q37 24 39 28Q35 29 32 24ZM35 34Q38 34 39 36Q37 37 35 34ZM54 28L56 24L56 27ZM53 35L55 33L55 35Z',
      lines: 'M36 43Q44 41 55 42M22 40Q22 53 31 56Q38 59 44 58'
    },
    {
      name: 'Diamondhead',
      faceRight: true,
      base: 'M8 26L12 20L18 15L30 10L40 2L40 13L48 21L50 33L56 44L46 51L36 59L23 54L19 50L15 48L12 41L10 33Z',
      markings: 'M40 2L40 13L44 18L37 13ZM8 26L21 27L37 15L44 20L50 33L56 44L46 51L44 35L40 25L37 21L24 32L20 33L12 31ZM11 30L20 32L18 35L15 35ZM24 31L36 22L34 28L29 32L24 33ZM15 40L21 42L32 38L39 33L34 40L22 45L17 44ZM34 41L42 34L40 42L32 49L27 52L31 46Z',
      lights: 'M12 31L19 33L17 34L15 34ZM25 31L34 25L32 28.5L28 31.5Z',
      lines: 'M12 20L18 15L30 10M21 27L24 32M12 37L15 40M16 45L21 48L27 52L32 49M21 48L22 45M27 52L36 59M39 33L40 25'
    },
    {
      name: 'XLR8',
      base: 'M2 10Q19 5 34 9Q54 13 60 29L56 27L57 36L59 40L57 43L62 44Q61 51 55 57L49 56Q44 48 32 42Q23 37 19 29Q13 18 2 10Z',
      markings: 'M2 10Q20 5 35 10Q54 14 60 29Q52 23 44 22Q36 20 34 25Q30 33 42 43L50 48L56 43L62 44Q61 51 55 57L49 56Q44 47 32 42Q23 37 19 29Q13 18 2 10ZM34 28L39 30Q43 25 53 26Q51 31 47 33Q43 35 39 33L34 32ZM47 39Q52 36 58 38L59 40Q53 39 47 41Z',
      lights: 'M40 31Q44 27 50 28Q46 33 40 31ZM7 11Q20 10 36 18L32 20Q21 14 7 11Z',
      lines: 'M34 24Q30 34 43 44L50 49L55 45M50 49L53 55'
    },
    {
      name: 'Humungousaur',
      base: 'M4 40Q5 26 12 15Q17 6 23 6Q31 6 42 14L50 20Q54 19 56 23L55 27Q60 29 62 33L62 39L59 42Q61 47 56 49Q50 52 41 51L33 57Q27 60 17 57L7 52Z',
      markings: 'M5 38Q8 23 16 14Q20 9 24 9Q30 10 37 14Q25 11 21 16Q12 24 12 36L17 43L23 47L17 54L8 51ZM28 25Q32 19 37 20Q42 21 46 25L51 27L47 30Q43 28 38 29Q32 29 31 25ZM52 22Q56 21 56 24L54 27L52 26ZM55 31Q58 30 60 33L58 34ZM28 34Q28 38 34 39Q45 42 58 38L62 37L60 42Q52 46 42 46Q33 45 29 42ZM33 47Q36 50 42 51L33 56L27 58Z',
      lights: 'M33 24Q37 23 43 27Q38 28 35 27ZM53 24L55 23L54 25ZM34 40Q46 43 58 39L57 41L54 42L53 41L52 43Q43 46 37 43Z',
      lines: 'M16 31Q19 23 26 19M27 25Q30 19 35 18M33 30Q39 33 44 30M46 31L49 36M37 46L39 50M49 46L50 50M15 39Q18 46 26 50'
    },
    {
      name: 'Heatblast',
      base: 'M32 59Q20 56 15 48Q7 40 7 29Q11 34 15 34C9 26 17 20 13 11Q19 13 21 21C25 14 17 9 24 1C24 9 35 10 34 21Q42 16 38 6C50 15 44 24 49 27Q53 24 52 18Q59 29 53 36L56 40L53 46Q53 54 47 58Q42 62 32 59Z',
      markings: 'M24 37Q22 31 26 25L38 32L44 31L48 24Q53 28 53 35L51 39L54 41L50 46L45 46L42 49L37 47L33 49L27 45ZM34 52L39 50L42 52L46 49L50 48L48 54L44 57L37 57Z',
      lights: 'M26 35Q33 36 39 42Q36 45 32 43Q28 41 26 38ZM46 41Q48 36 52 34L51 39L48 42ZM17 39C16 32 23 29 20 23Q27 31 21 38L21 44ZM27 19Q29 15 26 10Q32 14 32 23Z',
      lines: 'M17 45Q21 52 28 54M12 30Q13 35 16 37'
    },
    {
      name: 'Big Chill',
      base: 'M4 54Q11 48 14 35L19 15Q22 7 31 3Q42 7 52 17Q58 24 57 34L54 43L55 51L60 56Q51 60 42 58L31 55L22 60Z',
      markings: 'M5 54Q14 46 17 32L22 16L29 8Q24 18 22 34L18 48ZM25 47Q26 35 31 22Q34 15 41 16Q51 18 54 25L54 34L51 43L49 49L52 55L41 55L35 50L30 51ZM19 51L26 44L27 49L23 55Z',
      lights: 'M33 23Q39 24 43 30L41 33Q35 32 33 27ZM47 31Q48 26 52 25L52 29L49 32ZM36 34L40 36L39 39L35 37ZM48 35L52 32L50 37ZM41 40L43 38L44 42L46 39L47 43L42 44Z',
      lines: 'M31 5Q39 10 45 16M32 18Q27 25 24 38L22 46M31 52L37 47M48 48L46 54'
    },
    {
      name: 'Ripjaws',
      base: 'M4 38L9 31L4 31L13 24L7 23L19 17Q25 13 33 16Q37 6 46 4Q54 2 57 9Q61 11 58 15Q54 18 51 14Q50 11 53 9Q49 5 44 8Q39 11 38 18Q48 19 55 26L61 34L59 39L55 38L51 34L36 33L31 35Q34 44 43 46L53 44L58 42L59 48Q57 54 50 57Q39 61 30 56L21 51L12 54L14 47L6 49L10 42Z',
      markings: 'M6 30L20 20L15 27ZM6 37L18 29L13 36ZM37 24Q42 20 49 25Q49 30 45 31Q39 31 37 27ZM27 30Q39 30 50 32L60 35L59 39L53 37L48 34L35 34L32 36Q35 43 43 46L55 44L58 42L57 48Q53 52 45 53Q31 50 27 39Z',
      lights: 'M40 25Q43 23 47 26Q46 29 43 29Q40 28 40 25ZM54 10Q58 9 57 13Q55 15 53 13Q52 12 54 10ZM35 32L40 32L39 39ZM44 32L49 33L48 40ZM53 34L58 35L57 41ZM39 47L41 41L45 48ZM49 47L52 41L54 46Z',
      lines: 'M24 24Q18 30 18 38M21 38Q22 44 29 48M32 51Q42 58 50 54'
    },
    {
      name: 'Upgrade',
      base: 'M7 51Q17 43 18 31L19 21Q21 7 33 5Q48 3 53 14Q58 24 52 35Q48 42 45 45L45 51L51 55Q44 59 33 60Q21 59 7 54Z',
      markings: 'M8 52Q18 42 19 31L20 21Q22 8 33 6Q47 4 52 15Q57 24 51 35Q46 42 44 45L44 52L49 55L35 59L26 54L21 49L15 54Z',
      lights: 'M49 16C43 12 37 17 36 24C35 29 38 33 42 34C47 35 51 31 52 25C53 21 52 18 49 16ZM47 20C49 21 49 24 48 27C47 29 45 31 42 30C39 29 39 27 40 24C41 21 44 19 47 20ZM39 36L43 36L40 43L39 54L36 56L36 44ZM17 42L23 37L25 29L31 26L30 31L28 32L26 40L20 45L18 50L14 52ZM22 47L29 42L31 36L34 34L33 39L31 45L25 49L24 52Z',
      lines: 'M22 21Q24 11 32 9'
    }
  ];
  const svgNamespace = 'http://www.w3.org/2000/svg';
  function svg(tag, attributes) {
    const element = document.createElementNS(svgNamespace, tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  }

  function rimPoint(radius, degrees) {
    const radians = degrees * Math.PI / 180;
    return [radius * Math.sin(radians), -radius * Math.cos(radians)].join(' ');
  }

  const pitch = 360 / portraits.length;
  function mount(rotor) {
    const left = -pitch / 2;
    const right = pitch / 2;
    const wedge = [
      'M', rimPoint(192, left), 'A192 192 0 0 1', rimPoint(192, right),
      'L', rimPoint(124, right), 'A124 124 0 0 0', rimPoint(124, left), 'Z'
    ].join(' ');

    return portraits.map(({base, markings, lights, lines, faceRight}, index) => {
      const sector = svg('g', {class: 'sector', transform: 'rotate(' + (index * pitch + 26) + ')'});
      sector.append(svg('path', {class: 'panel', d: wedge}));
      const portrait = svg('g', {class: 'portrait', transform: faceRight ? 'translate(32 -190) scale(-1 1)' : 'translate(-32 -190)'});
      portrait.append(
        svg('path', {d: base, 'stroke-width': 1.8}),
        svg('path', {d: markings, fill: '#365f15', stroke: 'none'}),
        svg('path', {d: lights, fill: '#ebffae', stroke: 'none'}),
        svg('path', {d: lines, fill: 'none', stroke: '#497923', 'stroke-width': 1.4})
      );
      sector.append(portrait);
      rotor.append(sector);
      // Fit the actual artwork, including crests and lures, within one shared envelope.
      // Center each silhouette on the annulus without stretching its natural proportions.
      const bounds = portrait.getBBox();
      const size = 52 / Math.max(bounds.width, bounds.height, 1);
      const centerX = bounds.x + bounds.width / 2;
      const centerY = bounds.y + bounds.height / 2;
      portrait.setAttribute('transform',
        'translate(0 -158) scale(' + (faceRight ? -size : size) + ' ' + size +
        ') translate(' + (-centerX) + ' ' + (-centerY) + ')');
      return sector;
    });
  }
  window.OmniverseRing = {mount, pitch, names: portraits.map(portrait => portrait.name)};
})();
