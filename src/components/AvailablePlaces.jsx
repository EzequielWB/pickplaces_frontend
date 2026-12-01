import { useEffect, useMemo, useState } from 'react';

import Places from './Places.jsx';
import Error from './Error.jsx';
import { sortPlaces } from '../loc.js';
import { fetchPlaces } from '../http.js';

export default function AvailablePlaces({ coords, sortBy, onSelectPlace }) {
  const [places, setPlaces] = useState([]);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetchPlaces()
      .then((fetchedPlaces) => {
        if (!cancelled) setPlaces(fetchedPlaces);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      })
      .finally(() => {
        if (!cancelled) setIsFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const visiblePlaces = useMemo(
    () => sortPlaces(places, sortBy, coords),
    [places, sortBy, coords]
  );

  if (error) {
    return <Error title="Ocurrió un error" message={error} />;
  }

  return (
    <Places
      title="Lugares disponibles"
      places={visiblePlaces}
      isLoading={isFetching}
      loadingText="Cargando lugares..."
      fallbackText="No hay lugares disponibles."
      onSelectPlace={onSelectPlace}
    />
  );
}
