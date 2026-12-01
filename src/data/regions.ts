/** Subdivisiones con mapa (Natural Earth vía sane-topojson). Útiles para placas y otras metas regionales. */
export const REGION_NAMES: Record<string, Record<string, string>> = {
  US: {
    AK: "Alaska", AL: "Alabama", AR: "Arkansas", AZ: "Arizona", CA: "California", CO: "Colorado", CT: "Connecticut", DC: "Distrito de Columbia",
    DE: "Delaware", FL: "Florida", GA: "Georgia", HI: "Hawái", IA: "Iowa", ID: "Idaho", IL: "Illinois", IN: "Indiana", KS: "Kansas", KY: "Kentucky",
    LA: "Luisiana", MA: "Massachusetts", MD: "Maryland", ME: "Maine", MI: "Míchigan", MN: "Minnesota", MO: "Misuri", MS: "Misisipi", MT: "Montana",
    NC: "Carolina del Norte", ND: "Dakota del Norte", NE: "Nebraska", NH: "Nuevo Hampshire", NJ: "Nueva Jersey", NM: "Nuevo México", NV: "Nevada",
    NY: "Nueva York", OH: "Ohio", OK: "Oklahoma", OR: "Oregón", PA: "Pensilvania", RI: "Rhode Island", SC: "Carolina del Sur", SD: "Dakota del Sur",
    TN: "Tennessee", TX: "Texas", UT: "Utah", VA: "Virginia", VT: "Vermont", WA: "Washington", WI: "Wisconsin", WV: "Virginia Occidental", WY: "Wyoming",
  },
  CA: {
    AB: "Alberta", BC: "Columbia Británica", MB: "Manitoba", NB: "Nuevo Brunswick", NL: "Terranova y Labrador", NS: "Nueva Escocia", NT: "Territorios del Noroeste",
    NU: "Nunavut", ON: "Ontario", PE: "Isla del Príncipe Eduardo", QC: "Quebec", SK: "Saskatchewan", YT: "Yukón",
  },
  AU: {
    WA: "Australia Occidental", NT: "Territorio del Norte", SA: "Australia Meridional", QL: "Queensland", TS: "Tasmania", VI: "Victoria",
    CT: "Territorio de la Capital", JB: "Jervis Bay", NS: "Nueva Gales del Sur",
  },
  BR: {
    AC: "Acre", AL: "Alagoas", AM: "Amazonas", AP: "Amapá", BA: "Bahía", CE: "Ceará", DF: "Distrito Federal", ES: "Espírito Santo", GO: "Goiás",
    MA: "Maranhão", MG: "Minas Gerais", MS: "Mato Grosso del Sur", MT: "Mato Grosso", PA: "Pará", PB: "Paraíba", PE: "Pernambuco", PI: "Piauí",
    PR: "Paraná", RJ: "Río de Janeiro", RN: "Río Grande del Norte", RO: "Rondonia", RR: "Roraima", RS: "Río Grande del Sur", SC: "Santa Catarina",
    SE: "Sergipe", SP: "São Paulo", TO: "Tocantins",
  },
};

export const hasRegions = (code: string) => code in REGION_NAMES;
