export function portrait(i) {
  const skin = [
      "eb9a60",
      "f4bc81",
      "a95439",
      "da8050",
      "c37a4d",
      "ffbd86",
      "9e5139",
      "f1a16a",
      "ffc58b",
      "ba6844",
    ][i],
    ink = "#1a1923",
    bg = [
      "478482",
      "cb783b",
      "bf5850",
      "657e93",
      "d19b42",
      "a45242",
      "50887d",
      "ba8d58",
      "617e95",
      "b85036",
    ][i],
    coat = [
      "a63429",
      "294454",
      "efa93f",
      "34625b",
      "823636",
      "d48934",
      "993c39",
      "304662",
      "275352",
      "d49633",
    ][i];
  const hair = [
    "M20 119Q4 23 43 17Q100-4 105 76L110 119",
    "M22 63L12 31L25 34L21 19L37 24Q62-2 94 23L102 17L96 62",
    "M18 78Q-3 58 14 44Q9 20 34 23Q39 0 63 12Q88 2 93 26Q121 32 105 57Q116 80 86 88",
    "M24 65Q7 12 60 16Q103 12 96 61",
    "M10 126L21 46Q24 13 61 13Q98 15 101 54L115 126",
    "M21 67Q5 26 37 21Q85-6 103 38L94 70",
    "M21 64Q9 15 60 20Q109 19 96 70",
    "M23 64Q9 40 24 36Q14 17 40 20Q54 1 70 15Q97 9 99 40L94 63",
    "M11 101L20 43Q26 14 61 15Q98 12 101 48L106 99L85 92L60 55L31 92",
    "M20 57Q9 23 34 27Q50-5 66 17Q105 5 96 61",
  ][i];
  return `<svg viewBox="0 0 120 132" fill="${ink}">
<path fill="#${bg}" d="M0 0H120V132H0Z"/><path fill="#ffde89" opacity=".32" d="M0 0H110L0 87ZM0 97L120 4V22L0 115Z"/>
<g class="person"><path d="${hair}Z"/>${i === 6 ? '<circle cx="34" cy="24" r="22"/><circle cx="86" cy="24" r="22"/>' : ""}
<path fill="#${skin}" d="M46 78V102L23 115L64 131L97 113L73 99V78Z"/><path opacity=".55" d="M46 78V104L74 92V78"/>
<path fill="#${coat}" d="M0 132Q3 109 43 100L61 117L76 100Q115 109 120 132Z"/><path d="M0 132L12 114L39 102L55 132M120 132L110 113L83 102L70 132" opacity=".62"/>
<g transform="rotate(${i % 2 ? 6 : -6} 60 60)"><g fill="#${skin}"><ellipse cx="28" cy="65" rx="8" ry="10"/><ellipse cx="92" cy="65" rx="8" ry="10"/><path d="M28 55Q28 21 60 25Q95 21 92 59L87 79Q83 90 60 98Q37 92 33 79Z"/></g>
<path opacity=".29" d="M57 32L91 44L92 65L85 82L60 98L44 91L69 86L74 72L64 54Z"/>
<path d="${["M24 66L26 29L76 17L95 36L91 66L72 34Q53 50 32 48Z", "M24 63V27L84 19L99 48L67 36L75 48L42 37L29 63Z", "M23 60L23 29L67 17L96 30L94 60L78 40Q68 51 57 39Q43 51 34 40Z", "M23 60L22 30L83 19L98 49L80 36L31 43Z", "M22 75L20 39L61 15L98 36L94 72L81 44L42 44L40 33L37 44L29 45Z"][i % 5]}"/>
<path d="M36 54Q43 48 53 54M67 54Q76 48 84 54" fill="none" stroke="${ink}" stroke-width="3"/>
<g class="eyes"><ellipse cx="46" cy="61" rx="3" ry="4"/><ellipse cx="74" cy="61" rx="3" ry="4"/></g><path d="M59 61L54 73L62 74" opacity=".4"/>
<path d="M51 81Q61 ${i % 3 ? 84 : 87} 69 79" fill="none" stroke="${ink}" stroke-width="2"/>
${[0, 3, 6, 9].includes(i) ? '<g fill="none" stroke="#191921" stroke-width="2.5"><circle cx="45" cy="62" r="12"/><circle cx="75" cy="62" r="12"/><path d="M57 61H63M24 58L33 61M87 61L96 58"/></g>' : ""}
${i % 2 === 0 ? '<g fill="#ffcf61"><circle cx="26" cy="74" r="3"/><circle cx="94" cy="74" r="3"/></g>' : ""}
${i === 3 ? '<path fill="#bb462b" d="M19 46Q15 5 56 6Q98 3 101 46Z"/><path fill="#de6333" d="M16 32H104V47H16Z"/>' : ""}</g>
<path d="M36 104L51 115L60 132H44L47 121L34 119M80 102L66 115L60 132H77L73 121L87 116" fill="#ffdf99" opacity=".55"/></g></svg>`;
}
