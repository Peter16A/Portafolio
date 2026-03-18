export const obtenerHoraLocalEcuador = (): string => {
  const hora = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Guayaquil',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(new Date());

  return `${hora.replace(' AM', ' A.M.').replace(' PM', ' P.M.')} ECT`;
};
