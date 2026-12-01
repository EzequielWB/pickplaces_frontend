function toRad(value) {
  return (value * Math.PI) / 180;
}

function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lng2 - lng1);
  const l1 = toRad(lat1);
  const l2 = toRad(lat2);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(l1) * Math.cos(l2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function sortPlacesByDistance(places, lat, lon) {
  return [...places].sort(
    (a, b) =>
      calculateDistance(lat, lon, a.lat, a.lon) -
      calculateDistance(lat, lon, b.lat, b.lon)
  );
}

export function sortPlaces(places, sortBy, coords) {
  if (sortBy === 'name') {
    return [...places].sort((a, b) => a.title.localeCompare(b.title));
  }

  if (sortBy === 'distance' && coords) {
    return sortPlacesByDistance(places, coords.lat, coords.lon);
  }

  return [...places];
}
