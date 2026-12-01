// src/utils/adapters.js

/** Front (camelCase EN) → Back (snake_case PT) */
export function toBackendPayload(v) {
  return {
    dose: v.dose,
    biodisponibilidade: v.bioavailability,
    volume_distribuicao: v.volume,
    taxa_absorcao: v.absorption,
    taxa_eliminacao: v.elimination,
    intervalo: v.interval,
    administracoes: Math.floor(v.administrations),
    duracao: v.duration,
    concentracao_minima: v.effective,
    concentracao_toxica: v.toxic
  };
}

/** Back (snake_case PT) → Front (formato que o Simulator/Chart esperam) */
export function fromBackendResponse(res, params) {
  // Backend devolve { tempo, concentracao }; front espera { time, concentration }
  const data = (res.grafico ?? []).map(p => ({
    time: p.tempo,
    concentration: p.concentracao
  }));

  // Recalcula min/max do ÚLTIMO intervalo (o backend devolve min/max globais)
  const start = Math.max(0, (params.administrations - 1) * params.interval);
  const end = start + params.interval;

  const lastInterval = data.filter(p => p.time >= start && p.time <= end);
  const intervalMin = lastInterval.length
    ? Math.min(...lastInterval.map(p => p.concentration))
    : 0;
  const intervalMax = lastInterval.length
    ? Math.max(...lastInterval.map(p => p.concentration))
    : 0;

  const trough = data.reduce(
    (min, p) => (p.concentration < min.concentration ? p : min),
    data[0] ?? { time: 0, concentration: 0 }
  );

  return {
    tMax: res.tmax_isolado,
    cMax: res.cmax_isolado,
    secondDerivative: res.segunda_derivada_tmax,
    data,
    // Pico da curva com doses repetidas (vem pronto do backend)
    peak: { time: res.tmax_repetido, concentration: res.cmax_repetido },
    trough,
    intervalMin,
    intervalMax,
    // Extras úteis para exibir
    classification: res.classificacao,
    concentrationMinObserved: res.concentracao_minima_observada,
    concentrationMaxObserved: res.concentracao_maxima_observada
  };
}