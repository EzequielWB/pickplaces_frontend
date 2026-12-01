import { useEffect, useMemo, useState } from 'react';

import Places from './components/Places.jsx';
import Modal from './components/Modal.jsx';
import DeleteConfirmation from './components/DeleteConfirmation.jsx';
import logoImg from './assets/logo.png';
import AvailablePlaces from './components/AvailablePlaces.jsx';
import Error from './components/Error.jsx';
import Users from './components/Users.jsx';
import Preferences from './components/Preferences.jsx';
import { sortPlaces } from './loc.js';
import {
  fetchPreferences,
  fetchUserPlaces,
  updatePreferences,
  updateUserPlaces,
} from './http.js';

export default function App() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [userPlaces, setUserPlaces] = useState([]);
  const [preferences, setPreferences] = useState(null);
  const [coords, setCoords] = useState(null);
  const [isFetching, setIsFetching] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [placeToRemove, setPlaceToRemove] = useState(null);
  const [updateError, setUpdateError] = useState(null);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (position) =>
        setCoords({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        }),
      () => setCoords(null)
    );
  }, []);

  useEffect(() => {
    if (!selectedUser) {
      setUserPlaces([]);
      setPreferences(null);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setIsFetching(true);
    setLoadError(null);

    Promise.all([
      fetchUserPlaces(selectedUser.id),
      fetchPreferences(selectedUser.id),
    ])
      .then(([places, userPreferences]) => {
        if (cancelled) return;

        setUserPlaces(places);
        setPreferences(userPreferences);
      })
      .catch((requestError) => {
        if (!cancelled) setLoadError(requestError.message);
      })
      .finally(() => {
        if (!cancelled) setIsFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedUser]);

  const sortBy = preferences?.sortBy ?? 'distance';

  const visibleUserPlaces = useMemo(
    () => sortPlaces(userPlaces, sortBy, coords),
    [userPlaces, sortBy, coords]
  );

  async function handleSelectPlace(place) {
    if (!selectedUser || userPlaces.some((item) => item.id === place.id)) return;

    const previousPlaces = userPlaces;
    const nextPlaces = [place, ...previousPlaces];

    setUserPlaces(nextPlaces);

    try {
      await updateUserPlaces(selectedUser.id, nextPlaces);
    } catch (requestError) {
      setUserPlaces(previousPlaces);
      setUpdateError(requestError.message);
    }
  }

  async function handleRemovePlace() {
    const place = placeToRemove;
    setPlaceToRemove(null);

    if (!selectedUser || !place) return;

    const previousPlaces = userPlaces;
    const nextPlaces = previousPlaces.filter((item) => item.id !== place.id);

    setUserPlaces(nextPlaces);

    try {
      await updateUserPlaces(selectedUser.id, nextPlaces);
    } catch (requestError) {
      setUserPlaces(previousPlaces);
      setUpdateError(requestError.message);
    }
  }

  async function handlePreferencesChange(nextPreferences) {
    if (!selectedUser || !preferences) return;

    const previousPreferences = preferences;
    setPreferences(nextPreferences);

    try {
      await updatePreferences(selectedUser.id, nextPreferences);
    } catch (requestError) {
      setPreferences(previousPreferences);
      setUpdateError(requestError.message);
    }
  }

  return (
    <>
      <Modal open={updateError !== null} onClose={() => setUpdateError(null)}>
        {updateError && (
          <Error
            title="Ocurrió un error"
            message={updateError}
            onConfirm={() => setUpdateError(null)}
          />
        )}
      </Modal>

      <Modal
        open={placeToRemove !== null}
        onClose={() => setPlaceToRemove(null)}
      >
        <DeleteConfirmation
          onCancel={() => setPlaceToRemove(null)}
          onConfirm={handleRemovePlace}
        />
      </Modal>

      <header>
        <img src={logoImg} alt="Globo estilizado" />
        <h1>PlacePicker</h1>
        <p>
          Crea tu colección personal de lugares que te gustaría visitar o que ya
          visitaste.
        </p>
      </header>

      <div className="top-bar">
        <Users selectedUser={selectedUser} onUserChange={setSelectedUser} />
        <Preferences
          preferences={preferences}
          onChange={handlePreferencesChange}
        />
      </div>

      <main>
        {!selectedUser && (
          <p className="fallback-text">
            Elige un usuario para ver sus lugares.
          </p>
        )}

        {selectedUser && loadError && (
          <Error title="Ocurrió un error" message={loadError} />
        )}

        {selectedUser && !loadError && (
          <Places
            title={`Lugares elegidos por ${selectedUser.name}`}
            fallbackText="Elige los lugares que te gustaría visitar."
            isLoading={isFetching}
            loadingText="Cargando tus lugares..."
            places={visibleUserPlaces}
            onSelectPlace={setPlaceToRemove}
          />
        )}

        <AvailablePlaces
          coords={coords}
          sortBy={sortBy}
          onSelectPlace={handleSelectPlace}
        />
      </main>
    </>
  );
}
