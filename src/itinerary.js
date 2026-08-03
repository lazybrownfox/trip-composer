// Moteur d'itinéraire : une destination et une durée donnent un squelette de
// voyage — des étapes ordonnées, des ancres et, volontairement, des cases vides.

const EARTH_RADIUS_KM = 6371;

export function distanceBetween([latA, lonA], [latB, lonB]) {
  const toRad = (value) => (value * Math.PI) / 180;
  const deltaLat = toRad(latB - latA);
  const deltaLon = toRad(lonB - lonA);
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(toRad(latA)) * Math.cos(toRad(latB)) * Math.sin(deltaLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

export const paces = [
  { id: "flanerie", label: "Flânerie", note: "Peu d’étapes, du temps sur place", daysPerStop: 4 },
  { id: "equilibre", label: "Équilibre", note: "Le rythme par défaut", daysPerStop: 2.8 },
  { id: "tempo", label: "Tempo", note: "Plus de villes, séjours courts", daysPerStop: 1.9 },
];

function paceById(id) {
  return paces.find((pace) => pace.id === id) ?? paces[1];
}

function formatHours(hours) {
  if (hours < 1) return `${Math.max(10, Math.round((hours * 60) / 5) * 5)} min`;
  const whole = Math.floor(hours);
  const minutes = Math.round(((hours - whole) * 60) / 15) * 15;
  if (minutes === 0) return `${whole} h`;
  if (minutes === 60) return `${whole + 1} h`;
  return `${whole} h ${String(minutes).padStart(2, "0")}`;
}

// Une liaison connue prime toujours sur l'estimation.
export function linkBetween(destination, from, to) {
  const known =
    destination.links?.[`${from.id}>${to.id}`] ?? destination.links?.[`${to.id}>${from.id}`];
  if (known) return { ...known, distance: Math.round(distanceBetween(from.coordinates, to.coordinates)) };

  const distance = distanceBetween(from.coordinates, to.coordinates);
  const transport = destination.transport ?? { label: "Train", verb: "Train", speed: 160 };
  const flies = distance > (transport.flightThreshold ?? 1400);
  const hours = flies ? distance / 700 + 2.5 : (distance * 1.25) / transport.speed;

  return {
    duration: formatHours(hours),
    label: flies ? "Vol intérieur" : transport.label,
    model: flies ? "Vol intérieur" : transport.verb,
    speed: flies ? "≈ 700 km/h" : `${transport.speed} km/h`,
    estimated: true,
    distance: Math.round(distance),
  };
}

// Sélection : on part d'une porte d'entrée puis on agrège les villes qui
// combinent le mieux intérêt et proximité. Sur une durée courte, la pénalité de
// distance domine et l'itinéraire reste naturellement groupé.
function selectCities(pool, { stopCount, days, startId }) {
  if (!pool.length) return [];
  const sorted = [...pool].sort(
    (a, b) => a.priority - b.priority || Number(b.gateway) - Number(a.gateway),
  );
  const start =
    (startId && pool.find((city) => city.id === startId)) ||
    sorted.find((city) => city.gateway) ||
    sorted[0];

  const route = [start];
  const remaining = pool.filter((city) => city.id !== start.id);
  // Plus le voyage est court, plus s'éloigner coûte cher.
  const distanceWeight = 900 / Math.max(days, 2);

  while (route.length < stopCount && remaining.length) {
    let best = null;
    let bestScore = -Infinity;
    remaining.forEach((city) => {
      const nearest = Math.min(
        ...route.map((placed) => distanceBetween(placed.coordinates, city.coordinates)),
      );
      const score = (4 - city.priority) * 1000 - (nearest / 100) * distanceWeight;
      if (score > bestScore) {
        bestScore = score;
        best = city;
      }
    });
    route.push(best);
    remaining.splice(remaining.indexOf(best), 1);
  }

  return orderRoute(route, start);
}

// Ordre de parcours : plus proche voisin depuis la porte d'entrée.
function orderRoute(cities, start) {
  const ordered = [start];
  const rest = cities.filter((city) => city.id !== start.id);
  while (rest.length) {
    const current = ordered[ordered.length - 1];
    let nearestIndex = 0;
    let nearestDistance = Infinity;
    rest.forEach((city, index) => {
      const distance = distanceBetween(current.coordinates, city.coordinates);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    ordered.push(rest.splice(nearestIndex, 1)[0]);
  }
  return ordered;
}

// Répartition des nuits : on part de la durée idéale de chaque ville, on ajuste
// dans les bornes min/max, et le reliquat va aux étapes les plus fortes.
function allocateDays(cities, totalDays) {
  const allocation = cities.map((city) => Math.max(city.minDays ?? 1, 1));
  let used = allocation.reduce((sum, value) => sum + value, 0);

  const order = cities
    .map((city, index) => ({ index, city }))
    .sort((a, b) => a.city.priority - b.city.priority || (b.city.idealDays ?? 2) - (a.city.idealDays ?? 2));

  // On monte d'abord chaque ville vers sa durée idéale, puis vers son maximum.
  [
    (city) => city.idealDays ?? 2,
    (city) => city.maxDays ?? (city.idealDays ?? 2) + 1,
  ].forEach((ceiling) => {
    let progressed = true;
    while (used < totalDays && progressed) {
      progressed = false;
      order.forEach(({ index, city }) => {
        if (used >= totalDays) return;
        if (allocation[index] < ceiling(city)) {
          allocation[index] += 1;
          used += 1;
          progressed = true;
        }
      });
    }
  });

  // Trop de villes pour la durée : on retire les dernières étapes.
  while (used > totalDays && allocation.length > 1) {
    allocation.pop();
    cities.pop();
    used = allocation.reduce((sum, value) => sum + value, 0);
  }

  // Durée plus longue que le contenu balisé : le reliquat se répartit quand même,
  // sinon l'itinéraire s'arrêterait avant la fin du séjour.
  const fillOrder = order.filter(({ index }) => index < allocation.length);
  let cursor = 0;
  while (used < totalDays && fillOrder.length) {
    allocation[fillOrder[cursor % fillOrder.length].index] += 1;
    used += 1;
    cursor += 1;
  }

  return allocation;
}

function dayLabel(startDay, count) {
  if (count <= 1) return `Jour ${startDay}`;
  return `Jours ${startDay}–${startDay + count - 1}`;
}

function durationLabel(count) {
  return count <= 1 ? "1 jour" : `${count} jours`;
}

// Les ancres : le peu qu'on fixe pour que le reste puisse rester ouvert.
function buildAnchors(city, days, outboundLink, isLast) {
  const signature = city.pois?.find((poi) => !/gare|station|aéroport/i.test(poi.name)) ?? city.pois?.[1];
  const anchors = [];

  if (city.stay) {
    anchors.push({ type: "sleep", label: "Dormir", title: city.stay.area, note: city.stay.note });
  }
  if (signature) {
    anchors.push({
      type: "signature",
      label: "Le moment signature",
      title: signature.title ?? signature.name,
      note: signature.timing ?? signature.note,
    });
  }
  anchors.push(
    isLast || !outboundLink
      ? { type: "transport", label: "Repartir", title: "Retour", note: "Segment à caler sur le vol" }
      : {
          type: "transport",
          label: "Rejoindre l’étape suivante",
          title: `${outboundLink.label} · ${outboundLink.duration}`,
          note: outboundLink.estimated ? "Durée estimée, à confirmer" : outboundLink.model,
        },
  );

  // Chaque jour vaut deux demi-journées ; les ancres en occupent une poignée.
  const planned = Math.min(days * 2 - 1, (city.pois?.length ?? 3) - 1 + 1);
  const free = Math.max(1, days * 2 - planned);
  return { anchors, freeSlots: free };
}

export function assessDuration(destination, days, focus = null) {
  const all = destination.cities ?? [];
  const scoped = focus ? all.filter((city) => city.region === focus) : all;
  const cities = scoped.length ? scoped : all;
  const shortest = Math.min(...cities.map((city) => city.minDays ?? 1));
  const spread = cities.reduce((max, city) => {
    const furthest = Math.max(
      ...cities.map((other) => distanceBetween(city.coordinates, other.coordinates)),
    );
    return Math.max(max, furthest);
  }, 0);

  if (days < shortest) {
    return { level: "irrealiste", message: `Compter au moins ${shortest} jour${shortest > 1 ? "s" : ""} sur place.` };
  }
  if (spread > 2500 && days < 8) {
    return {
      level: "serre",
      message: "Le pays est vaste : sur cette durée, l’itinéraire reste volontairement resserré sur une seule région.",
    };
  }
  if (days > cities.reduce((sum, city) => sum + (city.maxDays ?? 3), 0)) {
    return {
      level: "large",
      message: "La durée dépasse le contenu balisé : des journées entières resteront libres.",
    };
  }
  return { level: "ok", message: "" };
}

export function buildItinerary(destination, { days = 7, pace = "equilibre", focus = null, startId = null } = {}) {
  const selectedPace = paceById(pace);
  const pool = focus
    ? destination.cities.filter((city) => city.region === focus)
    : destination.cities;
  const candidates = pool.length ? pool : destination.cities;

  const stopCount = Math.max(
    1,
    Math.min(Math.round(days / selectedPace.daysPerStop), candidates.length),
  );
  const cities = selectCities(candidates, { stopCount, days, startId });
  const allocation = allocateDays(cities, days);

  let cursor = 1;
  const stops = cities.map((city, index) => {
    const count = allocation[index];
    const next = cities[index + 1];
    const previous = cities[index - 1];
    const outboundLink = next ? linkBetween(destination, city, next) : null;
    const inboundLink = previous ? linkBetween(destination, previous, city) : null;
    const { anchors, freeSlots } = buildAnchors(city, count, outboundLink, !next);
    const stop = {
      ...city,
      days: dayLabel(cursor, count),
      dayCount: count,
      startDay: cursor,
      duration: durationLabel(count),
      mode: inboundLink ? inboundLink.duration : "Arrivée",
      inboundLink,
      outboundLink,
      anchors,
      freeSlots,
      train: outboundLink
        ? [`${city.city.split(" · ")[0]} → ${next.city.split(" · ")[0]}`, outboundLink.duration, outboundLink.label]
        : [`${city.city.split(" · ")[0]} → retour`, "Selon le vol", "Dernier segment à confirmer"],
      trainModel: outboundLink ? outboundLink.model : destination.transport?.verb ?? "Retour",
      trainSpeed: outboundLink ? outboundLink.speed : "—",
    };
    cursor += count;
    return stop;
  });

  const totalDistance = stops
    .slice(1)
    .reduce((sum, stop) => sum + (stop.inboundLink?.distance ?? 0), 0);

  return {
    destination,
    days,
    pace: selectedPace,
    focus,
    stops,
    totalDistance,
    freeSlots: stops.reduce((sum, stop) => sum + stop.freeSlots, 0),
    assessment: assessDuration(destination, days, focus),
  };
}
